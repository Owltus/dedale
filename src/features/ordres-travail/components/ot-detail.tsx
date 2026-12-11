import { IconeVignette } from '@/components/common/row-media-icon'
import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { ClipboardList, ListChecks } from 'lucide-react'
import { toast } from 'sonner'
import { ordresTravailQueries } from '../queries'
import { messageHistoriqueIntrouvable, valeurPrecedente } from '../correlation'
import { consoOperation } from '../schemas'
import { libelleReleve } from '../releves'
import {
  useChangerStatutOt,
  useDeleteOt,
  useReouvrirOt,
  useUpdateDatePrevueOt,
} from '../mutations'
import { useOperationsEditor } from '../use-operations-editor'
import {
  grouperParEquipement,
  statutOpTerminal,
  type OperationExecution,
} from '../operation-predicats'
import {
  OperationRow,
  estCompteur,
  estCompteurCumulatif,
} from './operation-row'
import { OperationsGroupeEquipement } from './operations-groupe-equipement'
import { OtDetailActions } from './ot-detail-actions'
import { ValiderToutDialog } from './valider-tout-dialog'
import { MotifDialog } from '@/components/common/motif-dialog'
import { DatePrevueDialog } from './date-prevue-dialog'
import { clesRacines } from '@/lib/cles-racines'
import { operationsQueries } from '@/features/operations/queries'
import { MiniatureThumb } from '@/features/miniatures/components/miniature-thumb'
import { useMiniatureUrls } from '@/features/miniatures/use-miniature-urls'
import { useRealtimeRefresh } from '@/hooks/use-realtime-refresh'
import { useUploadDrop } from '@/hooks/use-upload-drop'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useConfirmDelete } from '@/hooks/use-confirm-delete'
import { formatDate } from '@/lib/date'
import { writeErrorMessage } from '@/lib/erreurs'
import { listStack } from '@/lib/responsive'
import type { Database } from '@/lib/database.types'
import { DetailSkeleton } from '@/components/common/detail-skeleton'
import { ListRowSkeletons } from '@/components/common/list-row-skeletons'
import { DetailHeaderCard } from '@/components/common/detail-header-card'
import { PageContainer } from '@/components/common/page-container'
import {
  PageHeader,
  type PageHeaderCrumb,
} from '@/components/common/page-header'
import {
  DetailTabsShell,
  ONGLET_ETAT_VIDE,
} from '@/components/common/detail-tabs-shell'
import { ErrorState } from '@/components/common/error-state'
import { EmptyState } from '@/components/common/empty-state'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { ConfirmDeleteDialog } from '@/components/common/confirm-delete-dialog'
import { DocumentsTab } from '@/features/documents/components/documents-tab'
import { FileDropOverlay } from '@/components/common/file-drop-overlay'
import { Button } from '@/components/ui/button'

interface OtDetailProps {
  otId: string
  /** Site actif : cloisonne la query en plus de la RLS (défense en profondeur). */
  siteId: string
  canManage: boolean
}

type Onglet = 'operations' | 'documents'

export function OtDetail({ otId, siteId, canManage }: OtDetailProps) {
  const qc = useQueryClient()
  const {
    data: ot,
    isPending,
    isError,
    refetch,
  } = useQuery(ordresTravailQueries.detail(otId, siteId))
  const operationsQuery = useQuery(ordresTravailQueries.operations(otId))
  // Mise à jour LIVE du détail : changement de l'OT (statut/dates) ou de ses
  // opérations (saisie d'exécution) — ici, autre onglet ou autre utilisateur — sans F5.
  useRealtimeRefresh('ordres_travail', ordresTravailQueries.all())
  useRealtimeRefresh('operations_execution', ordresTravailQueries.all())
  // Focus auto réservé aux pointeurs fins (desktop) : sur tactile, un focus
  // programmatique ouvrirait le clavier virtuel sans valeur ajoutée (pas de Tab).
  const isFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')

  const navigate = useNavigate()
  const changerStatut = useChangerStatutOt()
  const reouvrir = useReouvrirOt()
  const supprimer = useDeleteOt()
  const updateDatePrevue = useUpdateDatePrevueOt()
  const { urlOf, refresh: refreshMiniatures } = useMiniatureUrls()

  // Suppression définitive (hard-delete) confirmée : état `toDelete` + toasts +
  // fermeture factorisés. Repli navigation vers la liste (l'OT n'existe plus).
  const suppression = useConfirmDelete<string>({
    onDelete: (id) => supprimer.mutateAsync(id),
    successMessage: 'OT supprimé',
    onSuccess: () => void navigate({ to: '/ordres-travail' }),
  })

  const [onglet, setOnglet] = useState<Onglet>('operations')
  const [annulerOpen, setAnnulerOpen] = useState(false)
  const [datePrevueOpen, setDatePrevueOpen] = useState(false)
  const [validerToutOpen, setValiderToutOpen] = useState(false)

  // Opérations calculées AVANT les retours anticipés : le moteur d'édition
  // (`useOperationsEditor`) appelle `useBlocker`/`useSaveShortcut`, qui doivent
  // être invoqués inconditionnellement (règle des hooks).
  const operations = operationsQuery.data ?? []

  // Repli des groupes par équipement. L'état initial est calculé UNE seule fois
  // par OT, depuis l'état SERVEUR : un groupe entièrement terminal naît replié.
  // Ensuite, seuls les choix de l'utilisateur (`ouverts`) comptent — une bascule,
  // un enregistrement ou un rafraîchissement temps réel ne replient jamais un
  // groupe de force (un groupe apparu après coup naît ouvert).
  const [repliInitial, setRepliInitial] = useState<{
    otId: string
    replies: ReadonlySet<string>
  } | null>(null)
  const [ouverts, setOuverts] = useState<Record<string, boolean>>({})
  if (operationsQuery.isSuccess && repliInitial?.otId !== otId) {
    const groupesServeur = grouperParEquipement(operationsQuery.data) ?? []
    setRepliInitial({
      otId,
      replies: new Set(
        groupesServeur
          .filter((g) => g.ops.every((op) => statutOpTerminal(op.statut)))
          .map((g) => g.cle),
      ),
    })
    setOuverts({})
  }
  const groupeOuvert = (cle: string) =>
    ouverts[cle] ?? !(repliInitial?.replies.has(cle) ?? false)

  // Clôture manuelle d'un OT rouvert (ou réactivé) : ses opérations étant déjà toutes
  // terminales, aucun déclencheur de clôture auto ne part (le trigger ne réagit
  // qu'à un changement de STATUT d'opération). La base valide la transition
  // reouvert → cloture et refuse si une opération n'est pas terminée. Déclaration
  // hoistée → utilisable comme `onRecloturer` du moteur d'édition ci-dessous.
  function recloturer() {
    changerStatut.mutate(
      { id: otId, statut: 'cloture' },
      {
        // Rien de réalisé (tout « non applicable ») → la base range l'OT en
        // « Annulé », comme la clôture automatique (migration 135).
        onSuccess: (ot) =>
          toast.success(
            ot.statut === 'annule'
              ? 'OT annulé : aucune opération réalisée'
              : 'OT clôturé',
          ),
        onError: (e) => toast.error(writeErrorMessage(e)),
      },
    )
  }

  // Moteur d'édition des opérations : saisies, enregistrement groupé, garde-fou de
  // navigation et Ctrl+S. Un SEUL bouton adaptatif (cf. OtDetailActions) l'actionne.
  const {
    setEdits,
    savingOps,
    opsReadOnly,
    opEdit,
    dirtyOps,
    toutesTerminalesApres,
    saveAllOps,
    basculerGroupe,
    aFaire,
    mesuresRestantes,
    toutValider,
    blocker,
  } = useOperationsEditor({
    ot,
    otId,
    operations,
    canManage,
    onglet,
    onRecloturer: recloturer,
  })

  // Relevés précédents des compteurs (rappel « précédent : X (+écart) ») : dernier
  // relevé de la même opération sur un OT antérieur de la même gamme. La RLS
  // cloisonne par site. Hook appelé AVANT les early-returns (règle des hooks).
  const aDesCompteurs = operations.some((op) => estCompteur(op))
  const previousReadingsQuery = useQuery(
    ordresTravailQueries.previousReadings(
      otId,
      ot?.gamme_id ?? null,
      ot?.date_prevue ?? null,
      aDesCompteurs,
    ),
  )
  // Corrélation en DEUX TEMPS (ADR 0012) : la provenance d'abord, le nom en repli
  // quand elle ne rattache rien. UN seul chemin pour la carte ET les lignes.
  const relevePrecedentDe = (op: (typeof operations)[number]) =>
    valeurPrecedente(previousReadingsQuery.data, ot?.gamme_id ?? null, op)

  // Troisième temps de l'ADR 0012 : quand aucun précédent n'est trouvé, dire
  // POURQUOI si on peut le constater. Sans cette liste, un tiret dit aussi bien
  // « première mesure » que « historique perdu » — et seul le second mérite
  // d'être signalé. La requête est minimale (une colonne) et mise en cache.
  const idsOperationsGammeQuery = useQuery(
    operationsQueries.idsOperations(
      aDesCompteurs ? (ot?.gamme_id ?? null) : null,
    ),
  )
  const messageHistoriqueDe = (op: (typeof operations)[number]) =>
    messageHistoriqueIntrouvable(op, idsOperationsGammeQuery.data)

  // Glisser-déposer sur TOUTE la page (réservé aux gestionnaires) : un dépôt
  // bascule sur l'onglet Documents et ouvre l'upload pré-rempli des fichiers ;
  // la fermeture de l'upload oublie les fichiers déposés.
  const {
    uploadOpen,
    droppedFiles,
    dragging,
    openUploadEmpty,
    onUploadOpenChange,
  } = useUploadDrop({
    enabled: canManage,
    onDrop: () => setOnglet('documents'),
  })

  // À l'ouverture de l'onglet Opérations (données chargées), on place le focus sur
  // le 1er champ valeur VIDE et non désactivé → saisie immédiate sans cliquer (puis
  // Tab enchaîne, déjà géré). Si tout est renseigné, ou OT verrouillé (champs
  // désactivés), on ne vole pas le focus. `requestAnimationFrame` attend le rendu.
  // Seuls les champs MONTÉS sont visés : un groupe par équipement replié est
  // démonté, ses champs sont donc naturellement exclus.
  useEffect(() => {
    // `isPending` = query DÉTAIL : tant qu'elle charge, l'onglet affiche le
    // squelette (les OperationRow ne sont pas encore dans le DOM). Sans ce garde,
    // si les opérations résolvent avant le détail, l'effet se déclencherait sur le
    // squelette (focus perdu) sans jamais se rejouer (course détail/opérations).
    if (
      !isFinePointer ||
      onglet !== 'operations' ||
      isPending ||
      !operationsQuery.isSuccess
    )
      return
    const raf = requestAnimationFrame(() => {
      const premierVide = Array.from(
        document.querySelectorAll<HTMLInputElement>(
          'input[data-op-value]:not([disabled])',
        ),
      ).find((i) => i.value.trim() === '')
      premierVide?.focus({ preventScroll: true })
      premierVide?.select()
    })
    return () => cancelAnimationFrame(raf)
    // Déclenché à l'ouverture de l'onglet / fin de chargement / changement d'OT,
    // PAS à chaque frappe (sinon le focus sauterait pendant la saisie).
  }, [isFinePointer, onglet, isPending, operationsQuery.isSuccess, otId])

  if (isPending) {
    return (
      <PageContainer>
        <PageHeader
          title="Ordre de travail"
          onBack={() => void navigate({ to: '/ordres-travail' })}
        />
        <DetailSkeleton />
      </PageContainer>
    )
  }
  if (isError) {
    return (
      <PageContainer>
        <PageHeader
          title="Ordre de travail"
          onBack={() => void navigate({ to: '/ordres-travail' })}
        />
        <ErrorState onRetry={() => void refetch()} />
      </PageContainer>
    )
  }
  if (!ot) {
    // Même écran « introuvable » que les fiches résolues par slug
    // (`SlugDetailRoute`) : on dit CE QUI s'est passé et on offre une sortie.
    return (
      <PageContainer>
        <PageHeader
          title="Ordre de travail"
          onBack={() => void navigate({ to: '/ordres-travail' })}
        />
        <EmptyState
          icon={ClipboardList}
          title="Cet ordre de travail n'existe plus"
          description="Le lien est peut-être périmé, l'ordre de travail a été supprimé, ou il n'est pas accessible depuis ce site."
          action={
            <Button onClick={() => void navigate({ to: '/ordres-travail' })}>
              Retour à la liste
            </Button>
          }
        />
      </PageContainer>
    )
  }

  // Strict inverse de `opsReadOnly` (calculé par le moteur d'édition) — une seule
  // règle, pas deux expressions en miroir à garder synchrones.
  const canEditOps = !opsReadOnly

  // Lignes rangées par équipement ; `null` = aucune ligne rattachée à un
  // équipement → rendu à plat, strictement identique à l'écran historique.
  const groupes = grouperParEquipement(operations)
  // Une ligne d'opération — la MÊME, à plat ou dans un groupe.
  const ligne = (op: OperationExecution) => (
    <OperationRow
      key={op.id}
      operation={op}
      value={opEdit(op)}
      onChange={(v) => setEdits((prev) => ({ ...prev, [op.id]: v }))}
      readOnly={opsReadOnly}
      previousValue={relevePrecedentDe(op)}
      messageHistorique={messageHistoriqueDe(op)}
    />
  )
  // Image ESTHÉTIQUE PROPRE de l'OT (snapshot souple hérité de la gamme — 067) :
  // un OT terminal garde la sienne même si la gamme change d'image ensuite.
  const otMiniatureId = ot.miniature_id ?? null

  function reactiver() {
    // Résurrection annule → planifie (refresh snapshots + régénère ops côté DB).
    changerStatut.mutate(
      { id: otId, statut: 'planifie' },
      {
        onSuccess: () => {
          toast.success('OT réactivé')
          setEdits({})
        },
        onError: (e) => toast.error(writeErrorMessage(e)),
      },
    )
  }

  function annuler(motif: string) {
    changerStatut.mutate(
      { id: otId, statut: 'annule', motifAnnulation: motif },
      {
        onSuccess: () => {
          toast.success('OT annulé')
          setAnnulerOpen(false)
        },
        onError: (e) => toast.error(writeErrorMessage(e)),
      },
    )
  }

  function confirmDatePrevue(valeurs: {
    datePrevue: string
    origine: Database['public']['Enums']['ot_origine']
  }) {
    if (!ot) return
    // origine envoyée seulement si l'utilisateur l'a changée (sinon on n'arme pas le
    // trigger backend pour un no-op). La base valide la bascule : planifie → programme
    // est ouvert aux rôles métier (migration 070), programme → planifie à tous.
    const origineChange = valeurs.origine !== ot.origine
    updateDatePrevue.mutate(
      {
        id: otId,
        datePrevue: valeurs.datePrevue,
        origine: origineChange ? valeurs.origine : undefined,
      },
      {
        onSuccess: () => {
          toast.success(
            origineChange
              ? 'Ordre de travail mis à jour'
              : 'Date prévue modifiée',
          )
          setDatePrevueOpen(false)
        },
        onError: (e) => toast.error(writeErrorMessage(e)),
      },
    )
  }

  function handleReouvrir() {
    // Réouverture en UN clic (pas de modal). Le motif est imposé par la base
    // (CHECK motif_reouverture_oblig_si_reouvert + RPC, valeur juridique NF EN
    // 13306) → on fournit une note générique automatique plutôt que de demander
    // une saisie. Le changement de statut reste tracé dans audit_log.
    reouvrir.mutate(
      { id: otId, motif: 'Réouverture' },
      {
        onSuccess: () => toast.success('OT rouvert'),
        onError: (e) => toast.error(writeErrorMessage(e)),
      },
    )
  }

  // Top bar : badge de STATUT + actions conditionnelles (cf. OtDetailActions).
  const headerActions = (
    <OtDetailActions
      ot={ot}
      onglet={onglet}
      canManage={canManage}
      canEditOps={canEditOps}
      dirtyCount={dirtyOps.length}
      toutesTerminalesApres={toutesTerminalesApres}
      nbAFaire={aFaire}
      savingOps={savingOps}
      changerStatutPending={changerStatut.isPending}
      updateDatePrevuePending={updateDatePrevue.isPending}
      reouvrirPending={reouvrir.isPending}
      suppressionPending={suppression.pending}
      onSave={() => void saveAllOps()}
      onToutValider={() => setValiderToutOpen(true)}
      onRecloturer={recloturer}
      onRattacherDocument={openUploadEmpty}
      onModifierDate={() => setDatePrevueOpen(true)}
      onAnnuler={() => setAnnulerOpen(true)}
      onReouvrir={handleReouvrir}
      onReactiver={reactiver}
      onSupprimer={() => suppression.demander(otId)}
    />
  )

  // Sommes de consommation par unité CUMULATIVE (kVA exclu via estCompteurCumulatif).
  // Réutilise les relevés précédents déjà chargés ; total partiel accepté.
  const toNombre = (s: string) =>
    s.trim() === '' || Number.isNaN(Number(s)) ? null : Number(s)
  // Valeur affichée dans la cellule « Relevé » de la carte d'en-tête : MÊME
  // logique exportée que la carte de liste (`libelleReleve`), mais seuil ≥ 2
  // occurrences d'une unité (carte d'en-tête). Vide → « — ».
  const releve =
    libelleReleve(
      operations.filter(estCompteurCumulatif).map((op) => {
        const e = opEdit(op)
        const precedent = relevePrecedentDe(op)
        return {
          symbole: op.unite_symbole ?? '',
          conso: consoOperation({
            precedent,
            courant: toNombre(e.valeur),
            depose: toNombre(e.indexDepose),
            pose: toNombre(e.indexPose),
          }),
        }
      }),
      2,
    ) || null

  // Fil d'Ariane : un OT vient d'une GAMME (décision PO) → on remonte vers le Plan de
  // maintenance et la gamme (ouverte via `?open`, l'explorateur reconstruit le chemin).
  // `Breadcrumb` replie automatiquement la racine en « … » → rendu « … › gamme › [OT] ».
  // OT sans gamme (ad hoc) : repli sur la liste des ordres de travail.
  const gammeId = ot.gamme_id
  const otBreadcrumb: PageHeaderCrumb[] = gammeId
    ? [
        {
          label: 'Plan de maintenance',
          onClick: () =>
            void navigate({ to: '/gammes/$', params: { _splat: '' } }),
        },
        {
          label: ot.nom_gamme,
          onClick: () =>
            void navigate({
              to: '/gammes/$',
              params: { _splat: '' },
              search: { open: gammeId },
            }),
        },
      ]
    : [
        {
          label: 'Ordres de travail',
          onClick: () => void navigate({ to: '/ordres-travail' }),
        },
      ]

  return (
    // Mode `fill` OBLIGATOIRE : `DetailTabsShell` porte sa PROPRE zone défilante
    // (en-tête + onglets fixes, corps `overflow-y-auto no-scrollbar`). Sans
    // `fill`, PageContainer traite son 1er enfant — ici la fiche ENTIÈRE — comme
    // en-tête FIXE `shrink-0` : le corps perd sa hauteur bornée, cesse de défiler
    // et se fait clipper par le `main` (overflow-hidden). Les gouttières sont
    // reprises de `FillHeader`/`ScrollBody`, que le mode `fill` ne pose pas.
    <PageContainer fill>
      {/* Géométrie portée par DetailTabsShell — la MÊME que les fiches gamme et
          prestataire. `overlay` rend la surcouche de glisser-déposer DANS la zone
          défilante (`relative`), qui voile toute la hauteur visible quel que soit
          l'onglet ; `bodyClassName` garde la colonne flex qui centre l'état vide
          « Aucun document » et laisse l'onglet Documents occuper la zone. */}
      <DetailTabsShell
        className="px-4 pt-6 pb-6 sm:px-6 lg:px-8"
        tabsAriaLabel="Sections de l’ordre de travail"
        value={onglet}
        onValueChange={setOnglet}
        items={[
          { id: 'operations', label: 'Opérations' },
          { id: 'documents', label: 'Documents' },
        ]}
        bodyClassName="flex flex-col"
        overlay={canManage ? <FileDropOverlay show={dragging} /> : undefined}
        header={
          <PageHeader
            title={ot.nom_gamme}
            description={ot.description_gamme ?? undefined}
            breadcrumb={otBreadcrumb}
            action={headerActions}
          />
        }
        headerCard={
          // Vignette + infos en grille 3 colonnes (l1 prestataire/périodicité/
          // relevé, l2 dates). Le relevé est masqué par une cellule vide quand
          // il n'y a aucune somme.
          <DetailHeaderCard
            thumbnail={
              <MiniatureThumb
                url={urlOf(otMiniatureId)}
                fallback={<IconeVignette icon={ClipboardList} size="lg" />}
                alt=""
                onError={refreshMiniatures}
                className="size-full rounded-none"
              />
            }
            fields={[
              { label: 'Prestataire', value: ot.nom_prestataire },
              { label: 'Périodicité', value: ot.libelle_periodicite },
              releve ? { label: 'Relevé', value: releve } : null,
              { label: 'Prévue', value: formatDate(ot.date_prevue) },
              {
                label: 'Début',
                value: ot.date_debut ? formatDate(ot.date_debut) : null,
              },
              {
                label: 'Clôture',
                value: ot.date_cloture ? formatDate(ot.date_cloture) : null,
              },
            ]}
          />
        }
      >
        {(actif) => (
          <>
            {actif === 'operations' ? (
              operationsQuery.isPending ? (
                <div className="flex flex-col gap-2">
                  {/* Les opérations sont des lignes : la brique de liste les
                      annonce à la bonne hauteur, au lieu d'une boucle maison. */}
                  <ListRowSkeletons count={3} />
                </div>
              ) : operationsQuery.isError ? (
                <ErrorState onRetry={() => void operationsQuery.refetch()} />
              ) : operations.length === 0 ? (
                <EmptyState
                  icon={ListChecks}
                  title="Aucune opération"
                  className={ONGLET_ETAT_VIDE}
                />
              ) : groupes === null ? (
                // Aucune ligne rattachée à un équipement : rendu à plat inchangé.
                <div className={listStack}>{operations.map(ligne)}</div>
              ) : (
                <div className="flex flex-col gap-4">
                  {groupes.map((g) => (
                    <OperationsGroupeEquipement
                      key={g.cle}
                      titre={g.titre}
                      lieu={g.lieu}
                      detail={g.detail}
                      statuts={g.ops.map((op) => opEdit(op).statut)}
                      ouvert={groupeOuvert(g.cle)}
                      onOuvertChange={(ouvert) =>
                        setOuverts((prev) => ({ ...prev, [g.cle]: ouvert }))
                      }
                      onBasculer={() => basculerGroupe(g.ops)}
                      readOnly={opsReadOnly}
                    >
                      {g.ops.map(ligne)}
                    </OperationsGroupeEquipement>
                  ))}
                </div>
              )
            ) : (
              <DocumentsTab
                liaison="documents_ordres_travail"
                parentColumn="ordre_travail_id"
                parentId={otId}
                uploadOpen={uploadOpen}
                onUploadOpenChange={onUploadOpenChange}
                uploadInitialFiles={droppedFiles}
                className="min-h-0 flex-1"
                namingContext={{
                  prestataire: ot.nom_prestataire,
                  objet: ot.nom_gamme,
                  date: ot.date_prevue,
                }}
                // La carte OT (liste/planning) affiche une icône documents
                // alimentée par `documentsParOt` — sous la clé `ordres_travail`,
                // jamais rafraîchie par l'invalidation interne de DocumentsTab
                // (clé `documents`). Sans ce câblage, la carte restait figée
                // après un ajout/retrait tant qu'on ne rechargeait pas la page.
                // `dashboard` pour la même raison : l'alerte « documents
                // manquants » lit `documents_ordres_travail`. Le canal temps
                // réel `documents` ne suffit pas — rattacher un document DÉJÀ
                // existant n'écrit que la table de liaison, aucun événement.
                onLiaisonChanged={() => {
                  for (const queryKey of [
                    ordresTravailQueries.all(),
                    clesRacines.tableauDeBord(),
                  ]) {
                    void qc.invalidateQueries({ queryKey })
                  }
                }}
              />
            )}
          </>
        )}
      </DetailTabsShell>

      <MotifDialog
        key={annulerOpen ? 'annuler-open' : 'annuler-closed'}
        open={annulerOpen}
        onOpenChange={setAnnulerOpen}
        title="Annuler l'ordre de travail"
        description="Indiquez le motif d'annulation (traçabilité obligatoire). L'intervention suivante sera programmée selon la fréquence habituelle de la gamme."
        confirmLabel="Annuler l'OT"
        destructive
        pending={changerStatut.isPending}
        onConfirm={annuler}
      />

      {/* Replanification : édition de la date prévue. `key` réinitialise le champ
          à la date courante à chaque ouverture (état interne au dialogue). */}
      <DatePrevueDialog
        key={datePrevueOpen ? 'date-open' : 'date-closed'}
        open={datePrevueOpen}
        onOpenChange={setDatePrevueOpen}
        datePrevue={ot.date_prevue.slice(0, 10)}
        origine={ot.origine}
        pending={updateDatePrevue.isPending}
        onConfirm={confirmDatePrevue}
      />

      {/* Tout valider à une date (aujourd'hui par défaut) — remonté à chaque
          ouverture (même patron que la date prévue) : la date repart du jour. */}
      <ValiderToutDialog
        key={validerToutOpen ? 'tout-open' : 'tout-closed'}
        open={validerToutOpen}
        onOpenChange={setValiderToutOpen}
        aFaire={aFaire}
        mesuresRestantes={mesuresRestantes}
        pending={savingOps}
        onConfirm={(v) => {
          void toutValider(v.date, v.statut).then(() =>
            setValiderToutOpen(false),
          )
        }}
      />

      {/* Suppression définitive de l'OT — même formulation que la liste. */}
      <ConfirmDeleteDialog
        {...suppression.dialogProps}
        entityLabel={`l'ordre de travail « ${ot.nom_gamme} »`}
        warning="Cette suppression est définitive. L'OT et ses opérations d'exécution sont retirés ; les documents rattachés restent dans la bibliothèque du site."
      />

      {/* Garde-fou navigation : saisies d'opérations non enregistrées. */}
      <ConfirmDialog
        open={blocker.status === 'blocked'}
        onOpenChange={(open) => {
          if (!open) blocker.reset?.()
        }}
        title="Modifications non enregistrées"
        description="Des saisies d'opérations n'ont pas été enregistrées. Si vous quittez cette page, elles seront perdues."
        confirmLabel="Quitter sans enregistrer"
        destructive
        onConfirm={() => blocker.proceed?.()}
      />
    </PageContainer>
  )
}
