import { Fragment } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2,
  MessageSquareWarning,
  Pencil,
  RotateCcw,
  Trash2,
  Wrench,
} from 'lucide-react'
import { toast } from 'sonner'
import { demandesQueries } from '../queries'
import {
  useReopenDemande,
  useDeleteDemande,
  usePrendreEnCharge,
  useCloturerDemande,
} from '../mutations'
import { DiEditDialog } from './di-edit-dialog'
import {
  STATUT_DI_CLOTURE,
  STATUT_DI_OUVERT,
  statutLabel,
  statutTone,
} from '../etat'
import { diTitre } from '../schemas'
import { utilisateursQueries } from '@/features/utilisateurs/queries'
import { nomAfficheTexte } from '@/features/equipements/format'
import { LienLieu } from '@/features/localisations/components/lien-lieu'
import {
  BadgesChambres,
  CLASSE_PICKUP,
  enPickup,
  useEtatChambres,
} from '@/features/stayntouch/components/badge-chambre'
import { useCurrentRole } from '@/hooks/use-current-role'
import { useAuth } from '@/auth'
import { formatDate, formatDateLong } from '@/lib/date'
import { writeErrorMessage } from '@/lib/erreurs'
import { useConfirmDelete } from '@/hooks/use-confirm-delete'
import { useEntityDialog } from '@/hooks/use-entity-dialog'
import { useRealtimeRefresh } from '@/hooks/use-realtime-refresh'
import * as perm from '@/lib/permissions'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { DetailHeaderCard } from '@/components/common/detail-header-card'
import { ConfirmDeleteDialog } from '@/components/common/confirm-delete-dialog'
import { TooltipIconButton } from '@/components/common/tooltip-icon-button'
import { StatusBadge } from '@/components/common/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Database } from '@/lib/database.types'

type Demande = Database['public']['Tables']['demandes_intervention']['Row']

interface DiDetailProps {
  demande: Demande
  /** Workflow (prendre en charge / clôturer / rouvrir) autorisé : rôle métier. */
  canResolve: boolean
}

/**
 * Fiche détail d'une demande d'intervention. Cycle de vie à 3 états (migration
 * 052) : Ouvert (1) → En cours (2) → Clôturé (3), transitions LIBRES côté métier
 * (Ouvert ↔ En cours ↔ Clôturé). Actions de la barre de titre selon le statut :
 * Modifier · Prendre en charge · Clôturer · Rouvrir · Supprimer, chacune gouvernée
 * par la RLS. La donnée vient de la liste (résolue par slug en amont).
 */
export function DiDetail({ demande, canResolve }: DiDetailProps) {
  const navigate = useNavigate()
  const { data: role } = useCurrentRole()
  const { session } = useAuth()
  // Fiche LIVE : le statut peut changer sans action directe de l'utilisateur
  // affiché (un autre technicien prend en charge/clôture la même DI depuis la
  // liste ou sa propre session) — sans ce refresh, la fiche déjà ouverte reste
  // périmée tant qu'on ne recharge pas la page. Même patron que `TravauxDetail`.
  useRealtimeRefresh('demandes_intervention', demandesQueries.all())
  const { data: localisations = [] } = useQuery(
    demandesQueries.localisations(demande.id),
  )
  const { data: equipements = [] } = useQuery(
    demandesQueries.equipements(demande.id),
  )
  // Créateur de la DI : nom résolu via la RLS users (soit, ou pairs de site).
  const { data: users = [] } = useQuery(utilisateursQueries.list())
  const createur =
    users.find((u) => u.id === demande.created_by)?.nom_complet ?? null
  // DI venue de Dmbook : auteur tel qu'écrit dans Dmbook (D21) et numéro discret (D16).
  const { data: lienDmbook } = useQuery(demandesQueries.lienDmbook(demande.id))
  // État StayNTouch des chambres (D5 : admin / manager / technicien), DI non clôturée seulement.
  const etatsChambres = useEtatChambres(
    demande.statut_di_id === STATUT_DI_CLOTURE ? null : demande.site_id,
  )
  const enCharge = usePrendreEnCharge()
  const reopen = useReopenDemande()
  const del = useDeleteDemande()
  const cloturer = useCloturerDemande()
  const editDialog = useEntityDialog<Demande>()
  const suppression = useConfirmDelete<string>({
    onDelete: (id) => del.mutateAsync(id),
    successMessage: 'Demande supprimée',
    onSuccess: () => void navigate({ to: '/demandes' }),
  })

  const statut = demande.statut_di_id
  const isCloture = statut === STATUT_DI_CLOTURE
  const canEdit = perm.canEditDemande(role, demande, session?.user.id)
  const canDelete = perm.canDeleteDemande(role, demande, session?.user.id)
  const hasActions = canEdit || canResolve || canDelete

  function handlePrendreEnCharge() {
    enCharge.mutate(demande.id, {
      onSuccess: () => toast.success('Demande prise en charge'),
      onError: (e) => toast.error(writeErrorMessage(e)),
    })
  }

  function handleReopen() {
    reopen.mutate(demande.id, {
      onSuccess: () => toast.success('Demande rouverte'),
      onError: (e) => toast.error(writeErrorMessage(e)),
    })
  }

  function handleCloturer() {
    cloturer.mutate(demande.id, {
      onSuccess: () => toast.success('Demande clôturée'),
      onError: (e) => toast.error(writeErrorMessage(e)),
    })
  }

  return (
    <PageContainer className="flex flex-col">
      <PageHeader
        title={diTitre(demande.constat)}
        description={`Constaté le ${formatDate(demande.date_constat)}${lienDmbook?.numero ? ` · Dmbook #${String(lienDmbook.numero)}` : ''}`}
        breadcrumb={[
          {
            label: "Demandes d'intervention",
            onClick: () => void navigate({ to: '/demandes' }),
          },
        ]}
        titleBadges={
          <StatusBadge tone={statutTone(statut)}>
            {statutLabel(statut)}
          </StatusBadge>
        }
        action={
          hasActions ? (
            <div className="flex items-center gap-2">
              {canEdit && (
                <TooltipIconButton
                  icon={<Pencil />}
                  label="Modifier la demande"
                  variant="outline"
                  onClick={() => editDialog.openEdit(demande)}
                />
              )}
              {/* Prendre en charge : Ouvert → En cours. */}
              {canResolve && statut === STATUT_DI_OUVERT && (
                <TooltipIconButton
                  icon={<Wrench />}
                  label="Prendre en charge"
                  variant="outline"
                  disabled={enCharge.isPending}
                  onClick={handlePrendreEnCharge}
                />
              )}
              {/* Clôturer : depuis Ouvert ou En cours → Clôturé (direct, sans note). */}
              {canResolve && !isCloture && (
                <TooltipIconButton
                  icon={<CheckCircle2 />}
                  label="Clôturer la demande"
                  variant="outline"
                  disabled={cloturer.isPending}
                  onClick={handleCloturer}
                />
              )}
              {/* Rouvrir : depuis En cours ou Clôturé → Ouvert. */}
              {canResolve && statut !== STATUT_DI_OUVERT && (
                <TooltipIconButton
                  icon={<RotateCcw />}
                  label="Rouvrir la demande"
                  variant="outline"
                  disabled={reopen.isPending}
                  onClick={handleReopen}
                />
              )}
              {canDelete && (
                <TooltipIconButton
                  icon={<Trash2 />}
                  label="Supprimer la demande"
                  variant="outline"
                  onClick={() => suppression.demander(demande.id)}
                />
              )}
            </div>
          ) : undefined
        }
      />

      {/* En-tête : qui / quand / où (carte partagée) ; le texte du constat suit. */}
      <DetailHeaderCard
        columns={2}
        fallbackIcon={MessageSquareWarning}
        fields={[
          lienDmbook?.auteur
            ? { label: 'Signalé dans Dmbook par', value: lienDmbook.auteur }
            : { label: 'Signalé par', value: createur ?? null },
          {
            label: 'Date de constat',
            value: formatDateLong(demande.date_constat),
          },
          localisations.length > 0
            ? {
                label: 'Localisations',
                value: localisations.map((l, i) => (
                  <Fragment key={l.local_id}>
                    {i > 0 && ', '}
                    <LienLieu
                      localId={l.local_id}
                      texte={l.locaux.nom}
                      className={
                        enPickup(l.locaux.nom, etatsChambres)
                          ? CLASSE_PICKUP
                          : undefined
                      }
                    />{' '}
                    <BadgesChambres lieu={l.locaux.nom} etats={etatsChambres} />
                  </Fragment>
                )),
              }
            : null,
          equipements.length > 0
            ? {
                label: 'Équipements',
                value: equipements
                  .map((e) =>
                    nomAfficheTexte({
                      categorie_nom: e.equipements.categories.nom,
                      categorie_valeur_principale:
                        e.equipements.categories.valeur_principale,
                      categorie_valeur_secondaire:
                        e.equipements.categories.valeur_secondaire,
                      categorie_valeur_tertiaire:
                        e.equipements.categories.valeur_tertiaire,
                      specifications: e.equipements.specifications,
                    }),
                  )
                  .join(', '),
              }
            : null,
        ]}
      />

      {/* Constat : le texte du signalement. */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Constat</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <p className="whitespace-pre-wrap">{demande.constat}</p>
        </CardContent>
      </Card>

      {/* Note de clôture (présente dès qu'une clôture a eu lieu ; conservée si rouverte). */}
      {demande.description_resolution && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Note de clôture</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <p className="whitespace-pre-wrap">
              {demande.description_resolution}
            </p>
            {demande.date_resolution && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                <dt className="text-muted-foreground">Date de clôture</dt>
                <dd>{formatDateLong(demande.date_resolution)}</dd>
              </dl>
            )}
            {!isCloture && (
              <p className="text-muted-foreground italic">
                Demande rouverte : cette note de clôture est conservée à titre
                d'historique.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <DiEditDialog
        key={editDialog.dialogKey}
        open={editDialog.open}
        onOpenChange={editDialog.onOpenChange}
        demande={editDialog.entity}
        siteId={demande.site_id}
      />

      <ConfirmDeleteDialog
        {...suppression.dialogProps}
        entityLabel="la demande"
        warning={`« ${diTitre(demande.constat)} » sera supprimée définitivement.`}
      />
    </PageContainer>
  )
}
