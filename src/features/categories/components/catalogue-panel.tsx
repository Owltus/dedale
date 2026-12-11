import { IconeVignette } from '@/components/common/row-media-icon'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { cheminCategorie } from '@/features/categories/chemin'
import {
  CopyPlus,
  Folder,
  FolderTree,
  PackagePlus,
  Pencil,
  Upload,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  categoriesQueries,
  type Categorie,
} from '@/features/categories/queries'
import { CategoryFormDialog } from './category-form-dialog'
import { ConfirmDeleteCategorieDialog } from './confirm-delete-categorie-dialog'
import { useMiniatureUrls } from '@/features/miniatures/use-miniature-urls'
import { MiniatureThumb } from '@/features/miniatures/components/miniature-thumb'
import { useCurrentRole } from '@/hooks/use-current-role'
import { useRealtimeRefresh } from '@/hooks/use-realtime-refresh'
import { useScope } from '@/hooks/use-scope'
import { useBiblioTreeDrill } from '@/hooks/use-biblio-tree-drill'
import { useLeafResync } from '@/hooks/use-leaf-resync'
import { useSiteContext } from '@/features/sites/site-context'
import { segOfUnique } from '@/lib/slug'
import { SCOPE_COMMUN, scopeMatches, scopeTarget } from '@/lib/scope'
import * as perm from '@/lib/permissions'
import {
  useTabAddAction,
  useTabHeader,
  type TabHeader,
} from '@/components/common/tab-actions'
import type { PageHeaderCrumb } from '@/components/common/page-header'
import { drillCrumbs } from '@/components/common/drill-crumbs'
import { TooltipIconButton } from '@/components/common/tooltip-icon-button'
import { ScopeSelect } from '@/components/common/scope-select'
import {
  ExporterVersSiteDialog,
  type ExportOutcome,
} from '@/components/common/exporter-vers-site-dialog'
import { EmptyState } from '@/components/common/empty-state'
import { ErrorState } from '@/components/common/error-state'
import { QueryState } from '@/components/common/query-state'
import { ListRowSkeletons } from '@/components/common/list-row-skeletons'
import { ListRow } from '@/components/common/list-row'
import {
  actionsEditionSuppression,
  type RowAction,
} from '@/components/common/row-actions'
import { ScopeBadges } from '@/components/common/scope-badges'
import { listStack } from '@/lib/responsive'

/**
 * Modèle minimal manipulé par le catalogue générique : les champs communs aux
 * modèles d'équipements ET d'opérations. Le reste (caractéristiques, items,
 * `est_actif`…) est l'affaire de la vue détail spécifique (`renderDetail`) ou des
 * callbacks de l'hôte (`modeleMasque`, `modeleSubtitle`).
 */
export interface CatalogueModele {
  id: string
  nom: string
  description: string | null
  site_id: string | null
  categorie_id: string
  miniature_id: string | null
}

interface LockedScope {
  portee: 'entreprise' | 'site'
  siteId: string | null
}

interface CategoryFormState {
  open: boolean
  categorie: Categorie | null
  preset?: {
    parent_id?: string
    scope?: 'equipement' | 'gamme' | 'mixte' | 'operation'
  }
  lockedScope: LockedScope | null
}

/** État de query du pool de modèles, réduit à ce dont le catalogue a besoin. */
interface PoolQueryLike<T> {
  data?: T[]
  isPending: boolean
  isError: boolean
  refetch: () => unknown
}

export interface CataloguePanelProps<T extends CatalogueModele> {
  /** Pool des modèles (toutes portées) — l'hôte appelle `useQuery(pool())`. */
  modelesQuery: PoolQueryLike<T>
  /** Table realtime des modèles (`modeles_equipements` / `modeles_operations`). */
  realtimeTable: 'modeles_equipements' | 'modeles_operations'
  /** Clé de query à invalider en realtime (`modelesXQueries.all()`). */
  modelesAllKey: readonly unknown[]
  /** Onglet de la Bibliothèque porteur du chemin d'URL. */
  drillKey: string
  /** Filtre des catégories ouvrables (scope selon la famille de modèle). */
  categoryScope: (c: Categorie) => boolean
  /** Scope posé sur une catégorie créée depuis ce catalogue. */
  categoryPresetScope: NonNullable<CategoryFormState['preset']>['scope']
  /**
   * Modèles à DEUX niveaux (catégorie → sous-catégorie, comme les gammes, 193) :
   * à la racine d'un arbre on ajoute une sous-catégorie ; seuls l'intérieur d'une
   * sous-catégorie reçoit des modèles (et leur import CSV).
   */
  sousCategories?: boolean
  /** RPC de copie « commun → site » d'un modèle. */
  copier: (args: {
    sourceModeleId: string
    siteCible: string
  }) => Promise<unknown>
  /** Titre du dialog « Copier vers un site ». */
  exportTitre: string
  /** Résumé (contenu emporté) du dialog de copie, pour un modèle donné. */
  exportResume: (m: T) => ReactNode
  /** Icône de repli d'une card de modèle (sans vignette). */
  modeleFallbackIcon: LucideIcon
  /** Icône de l'état vide « dans une catégorie ». */
  emptyModeleIcon: LucideIcon
  /** Titre de section par défaut (racine sans nœud courant). */
  sectionTitleFallback: string
  /** Libellé du bouton d'ajout d'un modèle. */
  labelNouveauModele: string
  /** Libellé du bouton « Modifier » (barre d'onglet en vue détail). */
  labelModifierModele: string
  /** Description d'état vide quand la création est permise. */
  labelEmptyAddModele: string
  /** Description d'état vide quand la création n'est pas permise. */
  labelEmptyNoneModele: string
  /** Sous-titre d'une card de modèle. */
  modeleSubtitle: (m: T) => string | undefined
  /** Badge « Masqué » optionnel (équipements : selon `est_actif`). */
  modeleMasque?: (m: T) => boolean
  /** Rend le dialog de création/édition de modèle (spécifique à la famille). */
  renderModeleForm: (ctx: {
    open: boolean
    onOpenChange: (open: boolean) => void
    modele: T | null
    current: Categorie
    cats: Categorie[]
  }) => ReactNode
  /** Rend la vue détail d'un modèle ouvert (caractéristiques / éditeur d'items). */
  renderDetail: (m: T, canEdit: boolean) => ReactNode
  /** Demande de suppression d'un modèle (l'hôte porte l'état + le dialog). */
  onAskDeleteModele: (m: T) => void
  /** Dialog de suppression d'un modèle (câblé par l'hôte, rendu ici). */
  deleteModeleDialog: ReactNode
  /**
   * Import CSV en masse dans la catégorie ouverte (bouton dédié dans la barre
   * d'onglet, à côté du +). Absent = la famille de modèles n'en propose pas.
   * `current` est la catégorie d'accueil : elle donne le rangement ET le
   * périmètre, exactement comme la création manuelle.
   */
  renderImportCsv?: (ctx: {
    open: boolean
    onOpenChange: (open: boolean) => void
    current: Categorie
    modeles: T[]
  }) => ReactNode
  /**
   * « Importer depuis le commun » : le site va se servir dans le catalogue de
   * l'entreprise (bouton visible dès qu'un SITE est le périmètre choisi, à tous
   * les paliers). `siteCible` est ce site, `modeles` le pool complet — la
   * famille trie elle-même communs et déjà installés.
   */
  renderImportCommun?: (ctx: {
    open: boolean
    onOpenChange: (open: boolean) => void
    siteCible: string
    modeles: T[]
  }) => ReactNode
}

/**
 * Ossature GÉNÉRIQUE d'un panneau catalogue PLAT de la Bibliothèque (catégorie →
 * modèle), factorisant les panneaux jumeaux « Modèles d'équipements » et
 * « Modèles d'opérations » : navigation par paliers via `useBiblioTreeDrill`,
 * cartes `ListRow`, CRUD catégories (+ `ConfirmDeleteCategorieDialog`) et modèles,
 * périmètre commun/site, export « Copier vers un site ». Les variations propres à
 * chaque famille (libellés, dialog de modèle, vue détail, flux de suppression)
 * sont injectées en props. La RLS reste l'arbitre réel.
 */
export function CataloguePanel<T extends CatalogueModele>({
  modelesQuery,
  realtimeTable,
  modelesAllKey,
  drillKey,
  categoryScope,
  categoryPresetScope,
  sousCategories = false,
  copier,
  exportTitre,
  exportResume,
  modeleFallbackIcon: ModeleFallbackIcon,
  emptyModeleIcon,
  sectionTitleFallback,
  labelNouveauModele,
  labelModifierModele,
  labelEmptyAddModele,
  labelEmptyNoneModele,
  modeleSubtitle,
  modeleMasque,
  renderModeleForm,
  renderDetail,
  onAskDeleteModele,
  deleteModeleDialog,
  renderImportCsv,
  renderImportCommun,
}: CataloguePanelProps<T>) {
  const { data: role } = useCurrentRole()
  const canManage = perm.canManageMetier(role)
  const canEntreprise = perm.canManageAdmin(role)
  const { scope, setScope } = useScope()
  // Sites accessibles (get_my_sites) : cibles possibles d'une copie commun → site.
  const { sites } = useSiteContext()

  const categoriesQuery = useQuery(categoriesQueries.pool())
  // Mises à jour live (modèles ET catégories) entre fenêtres / comptes.
  useRealtimeRefresh(realtimeTable, modelesAllKey)
  useRealtimeRefresh('categories', categoriesQueries.all())
  // Vignettes des catégories (images de cards) : URL signées résolues en lot,
  // rafraîchies en live (le hook s'abonne au pool de miniatures).
  const { urlOf, refresh: refreshMiniatures } = useMiniatureUrls()

  const [categoryForm, setCategoryForm] = useState<CategoryFormState>({
    open: false,
    categorie: null,
    lockedScope: null,
  })
  const [modeleForm, setModeleForm] = useState<{
    open: boolean
    modele: T | null
  }>({ open: false, modele: null })
  const [toDeleteCategorie, setToDeleteCategorie] = useState<Categorie | null>(
    null,
  )
  // Import CSV en masse dans la catégorie ouverte (généré via IA générative).
  const [importOpen, setImportOpen] = useState(false)
  // « Importer depuis le commun » : installation d'éléments communs sur le site.
  const [importCommunOpen, setImportCommunOpen] = useState(false)
  // Export d'un modèle COMMUN vers un site choisi (snapshot indépendant).
  const [exportState, setExportState] = useState<{
    open: boolean
    modele: T | null
  }>({ open: false, modele: null })

  // Périmètre de la catégorie en cours de création/édition (pour l'option « site »
  // de la Portée, affichée des deux côtés) : à l'édition = site de la catégorie ;
  // à la création = site verrouillé par le sélecteur de périmètre.
  const categorySiteId = categoryForm.categorie
    ? categoryForm.categorie.site_id
    : (categoryForm.lockedScope?.siteId ?? null)
  const categorySiteName =
    categorySiteId === null
      ? null
      : (sites.find((s) => s.id === categorySiteId)?.nom ?? null)

  // Catégories ouvrables (actives, scope propre à la famille) — TOUTES portées
  // confondues : sert de référentiel pour résoudre le chemin d'URL quel que soit
  // le filtre de périmètre (le sélecteur ne filtre que l'AFFICHAGE).
  const cats = (categoriesQuery.data ?? []).filter(categoryScope)
  // Descente d'arbre portée par l'URL (hook partagé de la Bibliothèque).
  const { path, current, depth, children, goTo, leafSeg, goToLeaf } =
    useBiblioTreeDrill(drillKey, cats)

  const modeles = modelesQuery.data ?? []

  // Sous-catégories du palier courant, filtrées par périmètre puis triées.
  const childCategories = children
    .filter((c) => scopeMatches(scope, c.site_id))
    .sort((a, b) => a.ordre - b.ordre || a.nom.localeCompare(b.nom))
  // Modèles rangés DANS la catégorie courante (visibles dès qu'on est descendu).
  const modelesInCurrent =
    current === null
      ? []
      : modeles
          .filter(
            (m) =>
              m.categorie_id === current.id && scopeMatches(scope, m.site_id),
          )
          .sort((a, b) => a.nom.localeCompare(b.nom))

  // Modèle OUVERT (vue détail, niveau FEUILLE) : résolu depuis le segment de
  // feuille de l'URL parmi les modèles de la catégorie courante (mêmes frères
  // qu'à la génération → slug stable).
  const openModele = (() => {
    if (leafSeg === undefined || current === null) return null
    const siblings = modeles.filter((m) => m.categorie_id === current.id)
    return siblings.find((m) => segOfUnique(m, siblings) === leafSeg) ?? null
  })()
  // Ouvre un modèle : chemin RÉEL du modèle (sa catégorie) + slug désambiguïsé sur
  // ses frères. Le chemin réel (et non le `path` courant) garde l'URL cohérente
  // même après un déplacement de catégorie. Catalogue plat → chemin = [la catégorie].
  const goToModele = (m: T, opts?: { replace?: boolean }) => {
    // Chemin complet (racine → sous-catégorie) : sans la racine, l'URL ne se résout pas.
    const chemin = cheminCategorie(cats, m.categorie_id)
    const siblings = modeles.filter((x) => x.categorie_id === m.categorie_id)
    goToLeaf(chemin, segOfUnique(m, siblings), {
      replace: opts?.replace,
    })
  }

  // Re-synchronise l'URL si le MODÈLE OUVERT est renommé/déplacé (« Modifier » ou
  // réception realtime) : son slug change → l'URL ne le résout plus → on réécrit
  // le chemin frais (REPLACE) sans fermer le détail ; supprimé → repli.
  useLeafResync({
    leafSeg,
    openItem: openModele,
    items: modeles,
    getItemId: (m) => m.id,
    goToItem: goToModele,
  })

  // Bouton « Copier vers un site » : seulement sur un modèle COMMUN et si
  // l'utilisateur a au moins un site accessible (la RPC reste l'arbitre réel).
  const canExport = canManage && sites.length > 0
  async function handleExportConfirm(
    siteCible: string,
  ): Promise<ExportOutcome> {
    const modele = exportState.modele
    if (!modele) return { ton: 'echec', message: 'Aucun modèle à copier.' }
    await copier({ sourceModeleId: modele.id, siteCible })
    const nomSite = sites.find((s) => s.id === siteCible)?.nom
    const surSite = nomSite ? `le site « ${nomSite} »` : 'le site'
    return {
      ton: 'succes',
      message: `« ${modele.nom} » copié sur ${surSite}. La copie apparaît dans sa catégorie (badge Site), visible sous le périmètre « Tout » (ou ${surSite}).`,
    }
  }

  // Gestion d'une catégorie / d'un modèle selon le rôle + la portée de l'élément
  // (commun → entreprise, site → métier). La base reste l'arbitre réel.
  const canManageCat = (c: Categorie) =>
    canManage && (canEntreprise || c.site_id !== null)
  const canEditModele = (m: T) =>
    canManage && (canEntreprise || m.site_id !== null)

  // Création de CATÉGORIE racine : adopte le périmètre du sélecteur. Désactivée
  // sur « Tout », ou sur Commun sans le droit entreprise.
  const targetSiteId = scopeTarget(scope)
  const canAddCategory =
    canManage &&
    targetSiteId !== undefined &&
    (targetSiteId !== null || canEntreprise)
  const rootLockedScope: LockedScope | null =
    targetSiteId === undefined
      ? null
      : {
          portee: targetSiteId === null ? 'entreprise' : 'site',
          siteId: targetSiteId,
        }

  // Création d'un modèle DANS la catégorie courante : portée héritée de la
  // catégorie ; droit = rôle métier (+ entreprise si commun).
  const canManageHere =
    current !== null && canManage && (current.site_id !== null || canEntreprise)

  // Sélecteur de périmètre TOUJOURS présent dans la barre d'onglet : interactif à
  // la racine, puis VERROUILLÉ une fois entré dans une catégorie / un modèle — il
  // affiche alors l'ORIGINE (Commun ou le site) du modèle ouvert, sinon de la
  // catégorie courante, sans pouvoir l'ouvrir.
  const scopeDisplay = (() => {
    if (current === null) {
      return <ScopeSelect value={scope} onChange={setScope} fluid />
    }
    // Vue détail : périmètre fixé par la catégorie / le modèle ouvert → vrai
    // dropdown NATIVEMENT désactivé (grisé) qui affiche l'origine.
    const origin = (openModele ?? current).site_id ?? SCOPE_COMMUN
    return <ScopeSelect value={origin} disabled fluid />
  })()

  const handleAddRootCategory = () => {
    setCategoryForm({
      open: true,
      categorie: null,
      preset: { scope: categoryPresetScope },
      lockedScope: rootLockedScope,
    })
  }

  const handleAddModele = () => setModeleForm({ open: true, modele: null })

  // Modèles à deux niveaux : une sous-catégorie rangée sous la racine courante,
  // sur le périmètre de cette racine.
  const handleAddSousCategorie = (racine: Categorie) => {
    setCategoryForm({
      open: true,
      categorie: null,
      preset: { scope: categoryPresetScope, parent_id: racine.id },
      lockedScope: racine.site_id
        ? { portee: 'site', siteId: racine.site_id }
        : { portee: 'entreprise', siteId: null },
    })
  }

  function handleEditCategory(categorie: Categorie) {
    setCategoryForm({ open: true, categorie, lockedScope: null })
  }

  // BARRE D'ONGLET = unique point d'entrée des actions, selon la vue :
  //   • racine (depth 0)       → + « Nouvelle catégorie » (+ sélecteur de périmètre) ;
  //   • catégorie ouverte      → + « Nouveau modèle » (rangé dans cette catégorie) ;
  //   • modèle ouvert (détail) → « Modifier » / « Copier » (pas de création).
  // « Importer depuis le commun » : MÊME bouton, MÊME place (barre d'onglet) à
  // tous les paliers — on le cherche toujours au même endroit. Proposé dès qu'on
  // REGARDE un site : sans objet sous « Commun » (on y est déjà) et sans
  // destination unique sous « Tout ».
  const importCommunBtn =
    renderImportCommun && canManage && typeof targetSiteId === 'string' ? (
      <TooltipIconButton
        icon={<PackagePlus />}
        label="Importer depuis le commun"
        variant="outline"
        onClick={() => setImportCommunOpen(true)}
      />
    ) : null

  const tabAddConfig: {
    action: (() => void) | null
    label: string
    disabled: boolean
    extra?: ReactNode
    actions?: ReactNode
  } = (() => {
    if (openModele !== null) {
      // Vue détail d'un modèle : pas de création (+ masqué), juste « Copier » (si
      // commun) et « Modifier » dans la barre d'onglet.
      return {
        action: null,
        label: labelModifierModele,
        disabled: false,
        extra: scopeDisplay,
        actions: (
          <>
            {canExport && openModele.site_id === null && (
              <TooltipIconButton
                icon={<CopyPlus />}
                label="Copier vers un site"
                variant="outline"
                onClick={() =>
                  setExportState({ open: true, modele: openModele })
                }
              />
            )}
            {canEditModele(openModele) && (
              <TooltipIconButton
                icon={<Pencil />}
                label={labelModifierModele}
                variant="outline"
                onClick={() =>
                  setModeleForm({ open: true, modele: openModele })
                }
              />
            )}
          </>
        ),
      }
    }
    if (depth === 0) {
      // Bouton TOUJOURS présent (comme les autres onglets), désactivé hors d'un
      // périmètre créable (« Tout » sélectionné, ou Commun sans droit entreprise).
      return {
        action: handleAddRootCategory,
        label: canAddCategory
          ? 'Nouvelle catégorie'
          : 'Création indisponible pour ce périmètre',
        disabled: !canAddCategory,
        extra: scopeDisplay,
        actions: importCommunBtn ?? undefined,
      }
    }
    // Modèles à deux niveaux (193) : à la racine d'un arbre, on ajoute une
    // sous-catégorie ; un modèle ne se range jamais directement à la racine.
    if (sousCategories && current !== null && current.parent_id === null) {
      return {
        action: () => handleAddSousCategorie(current),
        label: canManageHere
          ? 'Nouvelle sous-catégorie'
          : 'Création indisponible pour ce périmètre',
        disabled: !canManageHere,
        extra: scopeDisplay,
      }
    }
    return {
      // Idem : bouton présent mais désactivé si la création n'est pas permise ici.
      action: handleAddModele,
      label: canManageHere
        ? labelNouveauModele
        : 'Création indisponible pour ce périmètre',
      disabled: !canManageHere,
      extra: scopeDisplay,
      // Import CSV (mêmes conditions que la création manuelle, dont il emprunte
      // le chemin d'écriture) et import depuis le commun, côte à côte.
      actions:
        (importCommunBtn ?? (renderImportCsv && canManageHere)) ? (
          <div className="flex flex-wrap items-center gap-2">
            {importCommunBtn}
            {renderImportCsv && canManageHere && (
              <TooltipIconButton
                icon={<Upload />}
                label="Importer un CSV"
                variant="outline"
                onClick={() => setImportOpen(true)}
              />
            )}
          </div>
        ) : undefined,
    }
  })()
  useTabAddAction(tabAddConfig.action, tabAddConfig.label, {
    disabled: tabAddConfig.disabled,
    extra: tabAddConfig.extra,
    actions: tabAddConfig.actions,
  })

  // En-tête de descente : le titre SUIT le nœud courant (catégorie ou modèle
  // ouvert) et les ancêtres cliquables alimentent le fil « Bibliothèque › … ›… »
  // rendu par <Tabs>. À la RACINE (depth 0) → `null` (titre de section).
  const header: TabHeader | null = (() => {
    if (openModele !== null) {
      const breadcrumb: PageHeaderCrumb[] = drillCrumbs(path, goTo)
      return {
        title: openModele.nom,
        breadcrumb,
        description: openModele.description?.trim()
          ? openModele.description.trim()
          : undefined,
      }
    }
    if (depth === 0) return null
    const breadcrumb: PageHeaderCrumb[] = drillCrumbs(path.slice(0, -1), goTo)
    return {
      title: current?.nom ?? sectionTitleFallback,
      breadcrumb,
      description: current?.description?.trim()
        ? current.description.trim()
        : undefined,
    }
  })()
  useTabHeader(header)

  // Catégories sélectionnables comme PARENT à l'édition : racines de la famille
  // (modèle strict à 2 niveaux max ; un niveau de plus serait refusé par la base).
  const parentCandidates = cats.filter((c) => c.parent_id === null)

  const emptyHere =
    childCategories.length === 0 && modelesInCurrent.length === 0

  // Dialog de modèle (création/édition), partagé navigation + détail.
  const modeleFormDialog =
    canManage && current !== null
      ? renderModeleForm({
          open: modeleForm.open,
          onOpenChange: (open) => setModeleForm((f) => ({ ...f, open })),
          modele: modeleForm.modele,
          current,
          cats,
        })
      : null

  const exportDialog = canExport ? (
    <ExporterVersSiteDialog
      key={`export-${exportState.modele?.id ?? 'none'}`}
      open={exportState.open}
      onOpenChange={(open) => setExportState((s) => ({ ...s, open }))}
      titre={exportTitre}
      resume={exportState.modele ? exportResume(exportState.modele) : null}
      onConfirm={handleExportConfirm}
    />
  ) : null

  // VUE DÉTAIL : un modèle ouvert (niveau feuille).
  if (openModele !== null) {
    return (
      <>
        {renderDetail(openModele, canEditModele(openModele))}
        {modeleFormDialog}
        {exportDialog}
        {deleteModeleDialog}
      </>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <QueryState
        query={categoriesQuery}
        pending={<ListRowSkeletons count={4} />}
        empty={
          <EmptyState
            icon={FolderTree}
            title="Aucune catégorie"
            description={
              canAddCategory
                ? 'Crée une première catégorie avec le bouton + en haut à droite.'
                : 'Aucune catégorie accessible.'
            }
          />
        }
      >
        {() => {
          // La requête des modèles alimente listes et compteurs : on surface son
          // état ici, sinon une erreur serait avalée et un « vide » clignoterait.
          if (modelesQuery.isPending) return <ListRowSkeletons count={4} />
          if (modelesQuery.isError) {
            return <ErrorState onRetry={() => void modelesQuery.refetch()} />
          }
          if (emptyHere) {
            return (
              <EmptyState
                icon={depth === 0 ? FolderTree : emptyModeleIcon}
                title={depth === 0 ? 'Aucune catégorie ici' : 'Catégorie vide'}
                description={
                  depth === 0
                    ? 'Aucune catégorie dans ce périmètre pour le moment.'
                    : canManageHere
                      ? sousCategories && current.parent_id === null
                        ? 'Ajoute une sous-catégorie ci-dessus.'
                        : labelEmptyAddModele
                      : labelEmptyNoneModele
                }
              />
            )
          }
          return (
            <div className="flex flex-col gap-6">
              {childCategories.length > 0 && (
                <div className={listStack}>
                  {childCategories.map((cat) => {
                    const rowActions: RowAction[] = []
                    if (canManageCat(cat)) {
                      rowActions.push(
                        ...actionsEditionSuppression({
                          onModifier: () => handleEditCategory(cat),
                          onSupprimer: () => setToDeleteCategorie(cat),
                        }),
                      )
                    }
                    return (
                      <ListRow
                        key={cat.id}
                        media={
                          <MiniatureThumb
                            url={urlOf(cat.miniature_id)}
                            fallback={<IconeVignette icon={Folder} />}
                            // Image décorative : le titre porte déjà le nom accessible.
                            alt=""
                            onError={refreshMiniatures}
                            className="size-full rounded-none"
                          />
                        }
                        title={cat.nom}
                        subtitle={
                          cat.description?.trim()
                            ? cat.description.trim()
                            : undefined
                        }
                        badges={<ScopeBadges siteId={cat.site_id} />}
                        mobileMeta={<ScopeBadges siteId={cat.site_id} />}
                        // Descendre d'un palier (PUSH) : on ajoute la catégorie au
                        // chemin courant.
                        onClick={() => goTo([...path, cat])}
                        menuActions={rowActions.length ? rowActions : undefined}
                      />
                    )
                  })}
                </div>
              )}

              {current !== null && modelesInCurrent.length > 0 && (
                <div className={listStack}>
                  {modelesInCurrent.map((modele) => {
                    const editable = canEditModele(modele)
                    const rowActions: RowAction[] = []
                    // Copie commun → site : uniquement sur un modèle COMMUN.
                    if (canExport && modele.site_id === null)
                      rowActions.push({
                        label: 'Copier vers un site',
                        icon: CopyPlus,
                        onSelect: () => setExportState({ open: true, modele }),
                      })
                    if (editable) {
                      rowActions.push(
                        ...actionsEditionSuppression({
                          onModifier: () =>
                            setModeleForm({ open: true, modele }),
                          onSupprimer: () => onAskDeleteModele(modele),
                        }),
                      )
                    }
                    return (
                      <ListRow
                        key={modele.id}
                        media={
                          <MiniatureThumb
                            url={urlOf(modele.miniature_id)}
                            fallback={
                              <IconeVignette icon={ModeleFallbackIcon} />
                            }
                            alt=""
                            onError={refreshMiniatures}
                            className="size-full rounded-none"
                          />
                        }
                        title={modele.nom}
                        subtitle={modeleSubtitle(modele)}
                        badges={
                          <ScopeBadges
                            siteId={modele.site_id}
                            masque={modeleMasque?.(modele)}
                          />
                        }
                        mobileMeta={
                          <ScopeBadges
                            siteId={modele.site_id}
                            masque={modeleMasque?.(modele)}
                          />
                        }
                        // Ouvrir la page de détail du modèle.
                        onClick={() => goToModele(modele)}
                        menuActions={rowActions.length ? rowActions : undefined}
                      />
                    )
                  })}
                </div>
              )}
            </div>
          )
        }}
      </QueryState>

      {/* Création / édition de catégorie (racine ou sous-catégorie). */}
      {canManage && (
        <CategoryFormDialog
          key={
            (categoryForm.categorie
              ? `cat-edit-${categoryForm.categorie.id}`
              : `cat-new-${categoryForm.preset?.parent_id ?? 'root'}-${scope}`) +
            `-${String(categoryForm.open)}`
          }
          open={categoryForm.open}
          onOpenChange={(open) => setCategoryForm((f) => ({ ...f, open }))}
          categorie={categoryForm.categorie}
          preset={categoryForm.preset ?? { scope: categoryPresetScope }}
          categories={parentCandidates}
          canEntreprise={canEntreprise}
          siteId={categorySiteId}
          siteName={categorySiteName}
          lockedScope={
            categoryForm.categorie ? undefined : categoryForm.lockedScope
          }
          minimal
          // Portée visible en création ET modification (désactivée tant qu'imposée
          // par le contexte) → modal de création identique au modal de modification.
          hidePortee={false}
        />
      )}

      {/* Création / édition de modèle dans la catégorie. */}
      {modeleFormDialog}

      {deleteModeleDialog}

      <ConfirmDeleteCategorieDialog
        categorie={toDeleteCategorie}
        onClose={() => setToDeleteCategorie(null)}
        enfants={{
          sousCategories: cats.some(
            (c) => c.parent_id === toDeleteCategorie?.id,
          ),
          contenus: modeles.some(
            (m) => m.categorie_id === toDeleteCategorie?.id,
          ),
          labelContenu: 'modèles',
        }}
      />

      {exportDialog}

      {/* Installation d'éléments communs sur le site regardé. Monté seulement
          sous un périmètre de site : le pool complet est passé, la famille trie. */}
      {renderImportCommun &&
        typeof targetSiteId === 'string' &&
        renderImportCommun({
          open: importCommunOpen,
          onOpenChange: setImportCommunOpen,
          siteCible: targetSiteId,
          modeles,
        })}

      {/* Import CSV en masse : uniquement dans une catégorie OUVERTE — c'est elle
          qui donne le rangement et le périmètre des modèles créés. Remonté à
          chaque ouverture/fermeture pour repartir d'un formulaire vierge. */}
      {renderImportCsv &&
        current !== null &&
        !(sousCategories && current.parent_id === null) &&
        renderImportCsv({
          open: importOpen,
          onOpenChange: setImportOpen,
          current,
          modeles: modelesInCurrent,
        })}
    </div>
  )
}
