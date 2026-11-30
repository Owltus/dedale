import { useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Building, DoorOpen, Layers, Plus, Upload } from 'lucide-react'
import {
  blockingListTitle,
  blockingReason,
  localCascadeWarning,
  localisationsQueries,
} from '../queries'
import {
  useDeleteBatiment,
  useDeleteLocal,
  useDeleteNiveau,
} from '../mutations'
import { BatimentFormDialog } from './batiment-form-dialog'
import { NiveauFormDialog } from './niveau-form-dialog'
import { LocalFormDialog } from './local-form-dialog'
import { ImportCsvDialog } from './import-csv-dialog'
import { MiniatureThumb } from '@/features/miniatures/components/miniature-thumb'
import { useMiniatureUrls } from '@/features/miniatures/use-miniature-urls'
import { useCurrentRole } from '@/hooks/use-current-role'
import { useLocalisationsDrill } from '../use-localisations-drill'
import { useEntityDialog } from '@/hooks/use-entity-dialog'
import { useConfirmDelete } from '@/hooks/use-confirm-delete'
import { LieuFiche } from './lieu-fiche'
import type { OngletsDuLieu } from '../fiche-lieu'
import { caracteristiquesLocal, surfaceLocal } from '../lieu-format'
import { segOfUnique } from '@/lib/slug'
import { listStack } from '@/lib/responsive'
import * as perm from '@/lib/permissions'
import type { PageHeaderCrumb } from '@/components/common/page-header'
import { DrillPageHeader } from '@/components/common/drill-page-header'
import { FillHeader, ScrollBody } from '@/components/common/page-container'
import { TooltipIconButton } from '@/components/common/tooltip-icon-button'
import {
  TabActionContext,
  type TabActionApi,
  type TabAddConfig,
} from '@/components/common/tab-actions'
import { ListRow } from '@/components/common/list-row'
import { SyntheseLieux } from './synthese-lieux'
import {
  lieuxDepuisArbre,
  resumerLocaux,
} from '@/features/localisations/synthese'
import { actionsEditionSuppression } from '@/components/common/row-actions'
import { EmptyState } from '@/components/common/empty-state'
import { QueryState } from '@/components/common/query-state'
import { ListRowSkeletons } from '@/components/common/list-row-skeletons'
import { ConfirmDeleteDialog } from '@/components/common/confirm-delete-dialog'
import type { Database } from '@/lib/database.types'

type Batiment = Database['public']['Tables']['batiments']['Row']
type Niveau = Database['public']['Tables']['niveaux']['Row']
type Local = Database['public']['Tables']['locaux']['Row']

/**
 * Sous-titre d'une ligne de local : type, mesures, équipements de confort puis
 * caractéristiques du type renseignées. Hors du composant : React Compiler ne
 * compile pas une conditionnelle prise dans le test d'un `||`.
 */
function sousTitreLocal(l: Local, typeNom: string | null): string | undefined {
  return (
    [typeNom, surfaceLocal(l), ...caracteristiquesLocal(l)]
      .filter(Boolean)
      .join(' · ') || undefined
  )
}

type Suppression =
  | { kind: 'batiment'; item: Batiment }
  | { kind: 'niveau'; item: Niveau }
  | { kind: 'local'; item: Local }

const SUPPRESSION_SUCCES: Record<Suppression['kind'], string> = {
  batiment: 'Bâtiment supprimé',
  niveau: 'Niveau supprimé',
  local: 'Local supprimé',
}

/**
 * Explorateur des Localisations d'un site : navigation par CHEMIN d'URL
 * (`/localisations/<bâtiment>/<niveau>/<lieu>`), même patron
 * qu'Équipements/Bibliothèque (fil d'Ariane, lignes `ListRow`, boutons icône)
 * mais sur l'arbre hétérogène bâtiment → niveau → local. Racine : bâtiments ;
 * dans un bâtiment : ses niveaux ; dans un niveau : ses locaux ; un local
 * ouvert : sa fiche (`LieuFiche`).
 */
export function LocalisationsExplorer({
  siteId,
  onglets,
}: {
  siteId: string
  /** Onglets métier de la fiche d'un lieu, injectés par la route. */
  onglets?: OngletsDuLieu
}) {
  const { data: role } = useCurrentRole()
  const canEdit = perm.canManageMetier(role)
  const { segs, goTo } = useLocalisationsDrill()
  const { urlOf, refresh: refreshMiniatures } = useMiniatureUrls()
  // Bouton + de l'en-tête PILOTÉ par l'onglet actif de la fiche d'un lieu
  // (`useTabAddAction` : nouvelle demande, travaux, événement, document…),
  // même patron que la fiche équipement.
  const [lieuAddConfig, setLieuAddConfig] = useState<TabAddConfig | null>(null)
  const [lieuActionApi] = useState<TabActionApi>(() => ({
    setAction: setLieuAddConfig,
  }))

  const batimentsQuery = useQuery(localisationsQueries.batiments(siteId))
  const batiments = batimentsQuery.data ?? []
  const batiment = (() => {
    if (segs[0] === undefined) return null
    return batiments.find((b) => segOfUnique(b, batiments) === segs[0]) ?? null
  })()

  const niveauxQuery = useQuery(
    localisationsQueries.niveaux(batiment?.id ?? null),
  )
  const niveaux = niveauxQuery.data ?? []
  const niveau = (() => {
    if (segs[1] === undefined || !batiment) return null
    return niveaux.find((n) => segOfUnique(n, niveaux) === segs[1]) ?? null
  })()

  const locauxQuery = useQuery(localisationsQueries.locaux(niveau?.id ?? null))
  // Synthèse factuelle (option A) : l'arbre du site et les équipements, pour le
  // bandeau du bâtiment et du niveau ouverts.
  const arbreQuery = useQuery(localisationsQueries.arbre(siteId))
  const syntheseEquipQuery = useQuery(
    localisationsQueries.equipementsSynthese(siteId),
  )
  const locaux = locauxQuery.data ?? []
  // 3ᵉ palier : le LIEU ouvert, résolu parmi TOUS les locaux du niveau (mêmes
  // frères que `useLienLieu` en génération → adresse symétrique).
  const lieu = (() => {
    if (segs[2] === undefined || !niveau) return null
    return locaux.find((l) => segOfUnique(l, locaux) === segs[2]) ?? null
  })()
  const { data: types = [] } = useQuery(localisationsQueries.typesLocaux())
  const typeLabel = (id: number | null) =>
    id === null ? null : (types.find((t) => t.id === id)?.libelle ?? null)

  // Surfaces ROULÉES : un niveau = somme de ses locaux, un bâtiment = somme de ses
  // niveaux (vues d'agrégation). Indexées par id pour l'affichage.
  const batimentsSurfaceQuery = useQuery(
    localisationsQueries.batimentsSurface(siteId),
  )
  const niveauxSurfaceQuery = useQuery(
    localisationsQueries.niveauxSurface(batiment?.id ?? null),
  )
  const surfaceBatiment = new Map(
    (batimentsSurfaceQuery.data ?? []).map((r) => [r.batiment_id, r]),
  )
  const surfaceNiveau = new Map(
    (niveauxSurfaceQuery.data ?? []).map((r) => [r.niveau_id, r]),
  )
  // Libellé roulé : « X m² · Y m² chauffé · Z m³ · N pers. » — chaque terme
  // n'apparaît que s'il est > 0 (pas de bruit « 0 m² » sur un conteneur vide).
  const surfaceLabel = (row?: {
    surface_m2: number | null
    surface_chauffee_m2: number | null
    volume_m3: number | null
    capacite_personnes: number | null
  }) => {
    const parts = [
      (row?.surface_m2 ?? 0) > 0 ? `${String(row?.surface_m2)} m²` : null,
      (row?.surface_chauffee_m2 ?? 0) > 0
        ? `${String(row?.surface_chauffee_m2)} m² chauffé`
        : null,
      (row?.volume_m3 ?? 0) > 0 ? `${String(row?.volume_m3)} m³` : null,
      (row?.capacite_personnes ?? 0) > 0
        ? `${String(row?.capacite_personnes)} pers.`
        : null,
    ].filter((p): p is string => p !== null)
    return parts.length > 0 ? parts.join(' · ') : undefined
  }

  // Modales de création/édition (une par palier) + confirmation de suppression,
  // factorisées via les hooks communs (`useEntityDialog` / `useConfirmDelete`).
  const batDialog = useEntityDialog<Batiment>()
  const nivDialog = useEntityDialog<Niveau>()
  const locDialog = useEntityDialog<Local>()
  // `batiment`/`niveau` viennent de l'URL : le bouton Précédent du navigateur
  // (ou un renommage en temps réel) peut les annuler pendant qu'un dialog est
  // ouvert. On le ferme (ajustement pendant le rendu) plutôt que de le
  // démonter ouvert — il resurgirait seul au retour sur le palier.
  if (nivDialog.open && !batiment) nivDialog.close()
  if (locDialog.open && !niveau) locDialog.close()
  // Import en masse (CSV généré via IA générative) : disponible à tous les
  // paliers, le palier ouvert pré-remplit bâtiment/niveau dans le prompt.
  const [importCsvOpen, setImportCsvOpen] = useState(false)

  const delBatiment = useDeleteBatiment()
  const delNiveau = useDeleteNiveau()
  const delLocal = useDeleteLocal()

  const suppression = useConfirmDelete<Suppression>({
    onDelete: (s) => {
      const del =
        s.kind === 'batiment'
          ? delBatiment
          : s.kind === 'niveau'
            ? delNiveau
            : delLocal
      return del.mutateAsync(s.item.id)
    },
    successMessage: (s) => SUPPRESSION_SUCCES[s.kind],
  })
  const toDelete = suppression.toDelete

  function goToBatiment(b: Batiment) {
    goTo([segOfUnique(b, batiments)])
  }
  function goToNiveau(n: Niveau) {
    if (!batiment) return
    goTo([segOfUnique(batiment, batiments), segOfUnique(n, niveaux)])
  }
  function goToLieu(l: Local) {
    if (!batiment || !niveau) return
    goTo([
      segOfUnique(batiment, batiments),
      segOfUnique(niveau, niveaux),
      segOfUnique(l, locaux),
    ])
  }

  // Enfants BLOQUANTS de la cible (FK RESTRICT) comptés EN AMONT, à l'ouverture
  // de la confirmation, pour expliquer précisément le refus (nombre + noms) au
  // lieu d'une erreur opaque. Le local n'est PAS une feuille :
  // `equipements.local_id` est RESTRICT. La base reste l'arbitre réel.
  const blockingQuery = useQuery(
    localisationsQueries.blockingChildren(
      toDelete ? { kind: toDelete.kind, id: toDelete.item.id } : null,
    ),
  )
  const blockingCount = blockingQuery.data?.count ?? 0
  const deleteBlocked = toDelete !== null && blockingCount > 0
  // Vérification impossible (réseau/RLS) : on n'autorise PAS la suppression « à
  // l'aveugle ». On désactive et on l'explique, plutôt que de laisser la base
  // renvoyer son erreur opaque.
  const verifFailed = toDelete !== null && blockingQuery.isError
  // Liens d'un local supprimés EN CASCADE (DI, tâches de travaux, documents) :
  // non bloquants mais retirés → on les compte pour prévenir avant suppression.
  const cascadeQuery = useQuery(
    localisationsQueries.localCascade(
      toDelete?.kind === 'local' ? toDelete.item.id : null,
    ),
  )
  const cascadeWarn = cascadeQuery.data
    ? localCascadeWarning(cascadeQuery.data)
    : null

  // --- En-tête (titre racine ou fil d'Ariane) + action de création du palier. ---
  const newBtn = (label: string, onClick: () => void) =>
    canEdit ? (
      <TooltipIconButton
        icon={<Plus />}
        label={label}
        variant="outline"
        onClick={onClick}
      />
    ) : null

  const importCsvBtn = canEdit ? (
    <TooltipIconButton
      icon={<Upload />}
      label="Importer un CSV"
      variant="outline"
      onClick={() => setImportCsvOpen(true)}
    />
  ) : null

  // Description de SECTION, affichée à toutes les profondeurs → zone jamais vide.
  const sectionDescription = 'Bâtiments, niveaux et locaux du site.'

  // Ancêtres cliquables du palier courant, racine incluse. Vide à la racine :
  // `DrillPageHeader` en déduit qu'il n'y a pas de fil à rendre.
  const racine: PageHeaderCrumb = {
    label: 'Localisations',
    onClick: () => goTo([]),
  }
  const ancetres: PageHeaderCrumb[] =
    lieu && niveau && batiment
      ? [
          racine,
          { label: batiment.nom, onClick: () => goToBatiment(batiment) },
          { label: niveau.nom, onClick: () => goToNiveau(niveau) },
        ]
      : niveau && batiment
        ? [
            racine,
            { label: batiment.nom, onClick: () => goToBatiment(batiment) },
          ]
        : batiment
          ? [racine]
          : []

  const LieuAddIcon = lieuAddConfig?.icon ?? Plus
  const lieuAddBtn =
    lieuAddConfig?.action != null ? (
      <TooltipIconButton
        icon={<LieuAddIcon />}
        label={lieuAddConfig.label}
        variant="outline"
        onClick={lieuAddConfig.action}
      />
    ) : undefined

  const header = (
    <DrillPageHeader
      titreRacine="Localisations"
      ancetres={ancetres}
      titre={lieu?.nom ?? niveau?.nom ?? batiment?.nom}
      description={sectionDescription}
      action={
        // Fiche d'un lieu : l'action de l'onglet actif (le lieu est une
        // feuille, rien à y créer en tant que tel).
        lieu ? (
          lieuAddBtn
        ) : canEdit ? (
          <>
            {niveau && batiment
              ? newBtn('Nouveau local', locDialog.openCreate)
              : batiment
                ? newBtn('Nouveau niveau', nivDialog.openCreate)
                : newBtn('Nouveau bâtiment', batDialog.openCreate)}
            {importCsvBtn}
          </>
        ) : undefined
      }
    />
  )

  const dialogs = (
    <>
      {canEdit && (
        <BatimentFormDialog
          key={batDialog.dialogKey}
          open={batDialog.open}
          onOpenChange={batDialog.onOpenChange}
          siteId={siteId}
          batiment={batDialog.entity}
        />
      )}
      {canEdit && batiment && (
        <NiveauFormDialog
          key={nivDialog.dialogKey}
          open={nivDialog.open}
          onOpenChange={nivDialog.onOpenChange}
          batimentId={batiment.id}
          siteId={siteId}
          niveau={nivDialog.entity}
        />
      )}
      {canEdit && (
        <ImportCsvDialog
          open={importCsvOpen}
          onOpenChange={setImportCsvOpen}
          siteId={siteId}
          batiment={batiment}
          niveau={niveau}
        />
      )}
      {canEdit && niveau && (
        <LocalFormDialog
          key={locDialog.dialogKey}
          open={locDialog.open}
          onOpenChange={locDialog.onOpenChange}
          niveauId={niveau.id}
          siteId={siteId}
          local={locDialog.entity}
        />
      )}
      <ConfirmDeleteDialog
        {...suppression.dialogProps}
        entityLabel={
          toDelete?.kind === 'batiment'
            ? `le bâtiment « ${toDelete.item.nom} »`
            : toDelete?.kind === 'niveau'
              ? `le niveau « ${toDelete.item.nom} »`
              : toDelete?.kind === 'local'
                ? `le local « ${toDelete.item.nom} »`
                : 'l’élément'
        }
        blocked={deleteBlocked || verifFailed}
        loadingImpacts={blockingQuery.isFetching}
        blockedReason={
          verifFailed
            ? 'Impossible de vérifier le contenu de cet élément. Réessaie dans un instant.'
            : toDelete
              ? blockingReason(toDelete.kind, blockingCount)
              : undefined
        }
        impactsTitle={
          toDelete ? blockingListTitle(toDelete.kind, blockingCount) : undefined
        }
        impacts={blockingQuery.data?.names}
        warning={
          cascadeWarn
            ? `Cette suppression est définitive. ${cascadeWarn}`
            : 'Cette suppression est définitive.'
        }
      />
    </>
  )

  // Actions (modifier / supprimer) d'une ligne, réservées au rôle métier.
  // La suppression d'un conteneur non vide reste arbitrée par la confirmation
  // (`deleteBlocked`) → l'action figure toujours dans le menu, comme avant.
  const rowActions = (onModifier: () => void, onSupprimer: () => void) =>
    canEdit ? actionsEditionSuppression({ onModifier, onSupprimer }) : undefined

  let synthese: ReactNode = null
  if ((niveau || batiment) && arbreQuery.data && syntheseEquipQuery.data) {
    const resumes = resumerLocaux(
      lieuxDepuisArbre(arbreQuery.data),
      syntheseEquipQuery.data.map((e) => ({
        localId: e.local_id,
        flotte: e.categorie_nom ?? 'Sans flotte',
      })),
    )
    const perimetre = niveau
      ? resumes.filter((r) => r.local.niveauId === niveau.id)
      : resumes.filter((r) => r.local.batimentId === batiment?.id)
    synthese = (
      <SyntheseLieux resumes={perimetre} parNiveauVisible={niveau === null} />
    )
  }

  let content: ReactNode
  if (niveau) {
    content = (
      <QueryState
        query={locauxQuery}
        pending={<ListRowSkeletons count={4} />}
        empty={
          <EmptyState
            icon={DoorOpen}
            title="Aucun local"
            description={
              canEdit
                ? 'Crée le premier local de ce niveau.'
                : 'Aucun local dans ce niveau.'
            }
          />
        }
      >
        {(locaux) => (
          <div className={listStack}>
            {locaux.map((l) => (
              <ListRow
                key={l.id}
                media={
                  <MiniatureThumb
                    url={urlOf(l.miniature_id)}
                    fallback={<DoorOpen className="size-10" />}
                    alt=""
                    onError={refreshMiniatures}
                    className="size-full rounded-none"
                  />
                }
                title={l.nom}
                subtitle={sousTitreLocal(l, typeLabel(l.type_local_id))}
                onClick={() => goToLieu(l)}
                menuActions={rowActions(
                  () => locDialog.openEdit(l),
                  () => suppression.demander({ kind: 'local', item: l }),
                )}
              />
            ))}
          </div>
        )}
      </QueryState>
    )
  } else if (batiment) {
    content = (
      <QueryState
        query={niveauxQuery}
        pending={<ListRowSkeletons count={4} />}
        empty={
          <EmptyState
            icon={Layers}
            title="Aucun niveau"
            description={
              canEdit
                ? 'Crée le premier niveau de ce bâtiment.'
                : 'Aucun niveau dans ce bâtiment.'
            }
          />
        }
      >
        {(items) => (
          <div className={listStack}>
            {items.map((n) => (
              <ListRow
                key={n.id}
                media={
                  <MiniatureThumb
                    url={urlOf(n.miniature_id)}
                    fallback={<Layers className="size-10" />}
                    alt=""
                    onError={refreshMiniatures}
                    className="size-full rounded-none"
                  />
                }
                title={n.nom}
                subtitle={n.description ?? undefined}
                meta={surfaceLabel(surfaceNiveau.get(n.id))}
                mobileMeta={surfaceLabel(surfaceNiveau.get(n.id))}
                onClick={() => goToNiveau(n)}
                menuActions={rowActions(
                  () => nivDialog.openEdit(n),
                  () => suppression.demander({ kind: 'niveau', item: n }),
                )}
              />
            ))}
          </div>
        )}
      </QueryState>
    )
  } else {
    content = (
      <QueryState
        query={batimentsQuery}
        pending={<ListRowSkeletons count={4} />}
        empty={
          <EmptyState
            icon={Building}
            title="Aucun bâtiment"
            description={
              canEdit
                ? 'Crée le premier bâtiment de ce site.'
                : 'Aucun bâtiment sur ce site.'
            }
          />
        }
      >
        {(items) => (
          <div className={listStack}>
            {items.map((b) => (
              <ListRow
                key={b.id}
                media={
                  <MiniatureThumb
                    url={urlOf(b.miniature_id)}
                    fallback={<Building className="size-10" />}
                    alt=""
                    onError={refreshMiniatures}
                    className="size-full rounded-none"
                  />
                }
                title={b.nom}
                subtitle={b.description ?? undefined}
                meta={surfaceLabel(surfaceBatiment.get(b.id))}
                mobileMeta={surfaceLabel(surfaceBatiment.get(b.id))}
                onClick={() => goToBatiment(b)}
                menuActions={rowActions(
                  () => batDialog.openEdit(b),
                  () => suppression.demander({ kind: 'batiment', item: b }),
                )}
              />
            ))}
          </div>
        )}
      </QueryState>
    )
  }

  // FICHE D'UN LIEU : `LieuFiche` pose sa propre coquille (carte d'en-tête puis
  // onglets), comme la fiche équipement → pas de `ScrollBody`, juste l'en-tête
  // fixe. Le `key` remet la fiche à zéro d'un lieu à l'autre.
  if (lieu) {
    return (
      <TabActionContext.Provider value={lieuActionApi}>
        <div className="flex min-h-0 flex-1 flex-col">
          <FillHeader>{header}</FillHeader>
          <LieuFiche
            key={lieu.id}
            localId={lieu.id}
            siteId={siteId}
            onglets={onglets}
          />
        </div>
        {dialogs}
      </TabActionContext.Provider>
    )
  }

  // En-tête FIXE + corps DÉFILANT (mode `fill` de PageContainer), cohérent avec
  // Sites/Documents : seul le corps défile, le PageHeader reste en place.
  return (
    <>
      <FillHeader>{header}</FillHeader>
      <ScrollBody>
        {synthese}
        {content}
      </ScrollBody>
      {dialogs}
    </>
  )
}
