import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CATEGORIE_SCOPES, categorieSchema, emptyCategorie } from '../schemas'
import type { CategorieFormValues } from '../schemas'
import { useCreateCategorie, useUpdateCategorie } from '../mutations'
import type { Categorie } from '../queries'
import { writeErrorMessage } from '@/lib/erreurs'
import { resolvePorteeScope } from '@/lib/scope'
import type { LockedScope } from '@/lib/scope'
import { useSubmitDialog } from '@/hooks/use-submit-dialog'
import { Form } from '@/components/ui/form'
import { FormDialog } from '@/components/common/form-dialog'
import { IdentiteFields } from '@/components/common/fields/identite-fields'
import { MiniatureIdentiteField } from '@/features/miniatures/components/miniature-identite-field'
import { PorteeField } from '@/components/common/fields/portee-field'
import { SelectField } from '@/components/common/fields/select-field'
import { RadioField } from '@/components/common/fields/radio-field'

/**
 * Libellés contextuels des erreurs Postgres de création/édition d'une catégorie
 * (dialog partagé entre les onglets Gammes et Équipement), passés en surcharge à
 * `writeErrorMessage` — repli sur ses messages génériques pour le reste.
 */
const CATEGORIE_ERREURS = {
  // unique_violation : index `uq_categories_nom` (nom déjà pris à cet emplacement).
  '23505': 'Une catégorie portant ce nom existe déjà à cet emplacement.',
  // insufficient_privilege : RLS (hors scope d'écriture).
  '42501':
    'Action non autorisée : vous n’avez pas les droits sur ce périmètre.',
  // integrity_constraint_violation (trigger) : miniature hors scope (pool
  // entreprise ou même site que la catégorie requis).
  '23514': 'Cette image n’est pas disponible pour ce périmètre.',
} as const

interface Preset {
  parent_id?: string
  scope?: CategorieFormValues['scope']
  portee?: CategorieFormValues['portee']
}

interface CategoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categorie?: Categorie | null
  /** Présélection à la création (ex. ajout d'une sous-catégorie). */
  preset?: Preset
  /** Toutes les catégories visibles (pour le choix du parent). */
  categories: Categorie[]
  /** Droit de créer/éditer sur le scope entreprise (admin/manager). */
  canEntreprise: boolean
  siteId: string | null
  siteName: string | null
  /**
   * Création depuis le + de la page : portée VERROUILLÉE (les catégories sont en
   * commun) → le sélecteur de portée est masqué. Ignoré en édition.
   */
  lockedScope?: LockedScope | null
  /**
   * Création MINIMALE (navigation par paliers) : ne garde que Nom, Image et
   * Description (Type, Parent, État et Portée masqués). Ignoré en édition.
   */
  minimal?: boolean
  /**
   * Masque DÉFINITIVEMENT le champ « Type » (scope), création ET édition. Pour
   * les contextes où le scope est imposé (ex. onglet Gammes, toujours `gamme`) :
   * la valeur du preset / de la catégorie existante est conservée telle quelle à
   * la soumission. Si absent, le « Type » reste régi par le mode `minimal`.
   */
  hideScope?: boolean
  /**
   * Masque DÉFINITIVEMENT le champ « Portée », création ET édition. La portée
   * reste celle de `lockedScope` (création) ou de la catégorie existante
   * (édition) → soumission inchangée. Prime sur la déduction interne quand fourni.
   */
  hidePortee?: boolean
  /**
   * Masque le texte d'aide sous le titre (aucune `description` passée au
   * `FormDialog`). Pour les contextes épurés (ex. onglet Gammes).
   */
  hideDescription?: boolean
  /**
   * Autorise le DÉPLACEMENT d'une sous-catégorie vers une autre catégorie
   * parente, même en mode `minimal` : affiche un sélecteur « Catégorie parente »
   * en ÉDITION d'une sous-catégorie (jamais à la création ni sur une racine).
   * L'option « racine » n'est pas proposée (préserve le modèle à deux niveaux).
   * Les parents proposés = `categories` (filtrées self + descendance).
   */
  allowReparent?: boolean
}

function initialValues(
  categorie: Categorie | null | undefined,
  preset: Preset | undefined,
  canEntreprise: boolean,
  siteId: string | null,
  lockedScope: LockedScope | null | undefined,
): CategorieFormValues {
  if (categorie) {
    return {
      nom: categorie.nom,
      scope: categorie.scope,
      description: categorie.description ?? '',
      parent_id: categorie.parent_id ?? '',
      portee: categorie.site_id === null ? 'entreprise' : 'site',
      etat: categorie.est_actif ? 'actif' : 'inactif',
      miniature_id: categorie.miniature_id,
    }
  }
  return {
    ...emptyCategorie,
    // Portée verrouillée sur le périmètre de la page si fournie (Catégories =
    // commun) ; sinon défaut selon le rôle.
    portee: resolvePorteeScope({
      portee: emptyCategorie.portee,
      siteId,
      canEntreprise,
      lockedScope,
      isEdit: false,
    }).porteeInitiale,
    ...(preset?.parent_id ? { parent_id: preset.parent_id } : {}),
    ...(preset?.scope ? { scope: preset.scope } : {}),
    ...(preset?.portee && !lockedScope ? { portee: preset.portee } : {}),
  }
}

// Catégorie éditée + toute sa descendance : interdites comme parent (un cycle
// serait de toute façon refusé côté backend).
function descendantIds(rootId: string, categories: Categorie[]): Set<string> {
  const childrenByParent = new Map<string, Categorie[]>()
  for (const c of categories) {
    if (!c.parent_id) continue
    const list = childrenByParent.get(c.parent_id) ?? []
    list.push(c)
    childrenByParent.set(c.parent_id, list)
  }
  const excluded = new Set<string>([rootId])
  const stack: string[] = [rootId]
  for (let id = stack.pop(); id !== undefined; id = stack.pop()) {
    for (const child of childrenByParent.get(id) ?? []) {
      if (!excluded.has(child.id)) {
        excluded.add(child.id)
        stack.push(child.id)
      }
    }
  }
  return excluded
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  categorie,
  preset,
  categories,
  canEntreprise,
  siteId,
  siteName,
  lockedScope,
  minimal,
  hideScope,
  hidePortee: hidePorteeProp,
  hideDescription,
  allowReparent,
}: CategoryFormDialogProps) {
  const isEdit = Boolean(categorie)
  const create = useCreateCategorie()
  const update = useUpdateCategorie()
  const form = useForm<CategorieFormValues>({
    resolver: zodResolver(categorieSchema),
    defaultValues: initialValues(
      categorie,
      preset,
      canEntreprise,
      siteId,
      lockedScope,
    ),
  })
  const submit = useSubmitDialog<CategorieFormValues>({
    onSubmit: (data) =>
      categorie
        ? update.mutateAsync({ id: categorie.id, values: data, siteId })
        : create.mutateAsync({
            values: data,
            siteId: lockedScope ? lockedScope.siteId : siteId,
          }),
    successMessage: isEdit ? 'Catégorie modifiée' : 'Catégorie créée',
    close: () => onOpenChange(false),
    errorMessage: (e) => writeErrorMessage(e, CATEGORIE_ERREURS),
  })

  // Champs réactifs pilotant l'affichage (portée, type, parent).
  const portee = useWatch({ control: form.control, name: 'portee' })
  const scope = useWatch({ control: form.control, name: 'scope' })
  const parentId = useWatch({ control: form.control, name: 'parent_id' })

  const excluded = categorie
    ? descendantIds(categorie.id, categories)
    : new Set<string>()
  const parentOptions = categories.filter((c) => !excluded.has(c.id))
  // Dérivés de portée/périmètre (option Commun visible, image, verrouillage)
  // mutualisés avec les autres modales de catalogue.
  const scopeResolu = resolvePorteeScope({
    portee,
    siteId,
    canEntreprise,
    lockedScope,
    isEdit,
  })
  const showEntreprise = scopeResolu.showEntreprise
  // Création depuis le + : la portée vient du périmètre de la page → masquée.
  // La prop explicite (ex. onglet Gammes) prime sur cette déduction interne.
  const hidePortee = hidePorteeProp ?? scopeResolu.hidePortee
  // Mode minimal : juste Nom + Description, en création ET en édition (on
  // n'ajoute jamais à l'édition ce qui n'est pas proposé à la création).
  const compact = minimal === true
  // « Type » (scope) : masqué en mode compact, ou si forcé par la prop.
  const showScope = !compact && hideScope !== true
  const showPortee = !hidePortee
  // Déplacement d'une sous-catégorie vers une autre parente : en édition d'une
  // entrée AYANT un parent (donc une sous-catégorie), même en mode compact.
  const showReparent =
    allowReparent === true && isEdit && categorie?.parent_id != null
  // Le sélecteur « Parent » apparaît en mode complet (création/édition large) OU
  // pour un reparentage explicite. En reparentage, on NE propose PAS « racine »
  // (préserve le modèle racine → sous-catégorie → gamme).
  const showParentSelect = !compact || showReparent
  // Image : périmètre = celui de la catégorie (portée) ; téléversement autorisé
  // sur le commun pour les rôles entreprise, et sur un site pour tout éditeur.
  const miniatureSite = scopeResolu.miniatureSite
  const canUploadMiniature = scopeResolu.canUploadMiniature
  // Description adaptée au scope : modèles d'équipement et gammes distinguent
  // catégorie racine et sous-catégorie (deux niveaux, 193).
  const compactDescription =
    scope === 'gamme'
      ? parentId
        ? 'Une sous-catégorie, rattachée à sa catégorie de gammes parente.'
        : 'Une catégorie racine pour organiser tes gammes.'
      : scope === 'equipement'
        ? parentId
          ? 'Une sous-catégorie, rangée dans sa catégorie de modèles.'
          : 'Une catégorie pour ranger tes modèles d’équipement.'
        : scope === 'parc'
          ? parentId
            ? 'Une sous-catégorie rattachée à une catégorie d’équipements.'
            : 'Regroupez vos équipements par grande famille (CVC, électricité, plomberie…).'
          : scope === 'operation'
            ? 'Une catégorie pour ranger tes modèles d’opération.'
            : 'Une catégorie pour ranger tes modèles d’équipement.'
  // Sous-catégorie = présence d'un parent (catégorie existante ou présélection) :
  // adapte le titre (« catégorie » vs « sous-catégorie »).
  const estSousCat = (categorie?.parent_id ?? preset?.parent_id) != null
  // Complément de titre selon le type : le titre nomme explicitement CE QUE la
  // catégorie range, pour coller à l'onglet où l'on se trouve (« Nouvelle catégorie
  // de modèles d'équipement », etc.) et lever toute ambiguïté.
  const titreComplement = (
    {
      parc: ' d’équipements',
      equipement: ' de modèles d’équipement',
      operation: ' de modèles d’opération',
      gamme: ' de gammes',
      mixte: '',
    } as Record<CategorieFormValues['scope'], string>
  )[scope]

  const scopeOptions = CATEGORIE_SCOPES.map((s) => ({
    value: s.value,
    label: s.label,
  }))
  // Sélecteur « Parent » : option « racine » proposée hors reparentage (déplacer
  // une sous-catégorie ne peut la rendre racine), puis les parents autorisés.
  // L'option « racine » passe par `optionAucune` (un item à `value: ''` serait
  // avalé par Radix et n'afficherait jamais son libellé une fois choisi).
  const parentSelectOptions = parentOptions.map((c) => ({
    value: c.id,
    label: c.nom,
  }))

  return (
    <Form {...form}>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={`${isEdit ? 'Modifier la' : 'Nouvelle'} ${
          estSousCat ? 'sous-catégorie' : 'catégorie'
        }${titreComplement}`}
        description={
          hideDescription
            ? undefined
            : compact
              ? compactDescription
              : 'Une catégorie racine n’a pas de parent ; une sous-catégorie est rattachée à une catégorie parente.'
        }
        onSubmit={() => void form.handleSubmit(submit)()}
        submitLabel={isEdit ? 'Enregistrer' : 'Créer'}
        pendingLabel="Enregistrement…"
        pending={form.formState.isSubmitting}
      >
        <IdentiteFields
          control={form.control}
          nomName="nom"
          descriptionName="description"
          image={
            <MiniatureIdentiteField
              control={form.control}
              name="miniature_id"
              targetSiteId={miniatureSite}
              canUpload={canUploadMiniature}
            />
          }
        />
        {(showScope || showPortee) && (
          <div
            className={
              showScope && showPortee
                ? 'grid grid-cols-1 gap-4 sm:grid-cols-2'
                : undefined
            }
          >
            {showScope && (
              <SelectField
                control={form.control}
                name="scope"
                label="Type"
                required
                options={scopeOptions}
              />
            )}
            {showPortee && (
              <PorteeField
                control={form.control}
                name="portee"
                showEntreprise={showEntreprise}
                siteId={siteId}
                siteName={siteName}
              />
            )}
          </div>
        )}
        {showParentSelect && (
          <SelectField
            control={form.control}
            name="parent_id"
            label={showReparent ? 'Catégorie parente' : 'Parent'}
            options={parentSelectOptions}
            optionAucune={
              showReparent ? undefined : '— Aucun (catégorie racine) —'
            }
            hint={
              showReparent
                ? 'Choisir une autre catégorie déplace la sous-catégorie et ses gammes.'
                : undefined
            }
          />
        )}
        {!compact && (
          <RadioField
            control={form.control}
            name="etat"
            label="État"
            options={[
              { value: 'actif', label: 'Actif' },
              { value: 'inactif', label: 'Masqué' },
            ]}
          />
        )}
      </FormDialog>
    </Form>
  )
}
