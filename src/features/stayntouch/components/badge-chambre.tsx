import { useQuery } from '@tanstack/react-query'
import { useCurrentRole } from '@/hooks/use-current-role'
import { useRealtimeRefresh } from '@/hooks/use-realtime-refresh'
import { StatusBadge, toneBadgeClasses } from '@/components/common/status-badge'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import {
  estPerime,
  LIBELLE_ACCES,
  LIBELLE_MENAGE,
  moitieEnCours,
  moitiesBadge,
  numerosChambres,
  ROLES_CHAMBRES,
  tonMot,
} from '../etat'
import { stayntouchQueries, type EtatChambre } from '../queries'

const heure = (iso: string) =>
  new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })

/**
 * Badge d'UNE chambre, style de l'extension (D4) : « IN / INC », la moitié de
 * journée en cours mise en avant, couleurs par mot. Pastille PICKUP à côté (D3).
 * État de plus de 15 min → « ? » gris : on ne décide pas d'entrer sur un état périmé.
 */
export function BadgeChambre({
  etat: e,
  maintenant = new Date(),
}: {
  etat: EtatChambre
  maintenant?: Date
}) {
  const perime = estPerime(e.pms_le, maintenant)
  const m = moitiesBadge(e)
  const enCours = moitieEnCours(maintenant)
  const details = [
    `Chambre ${e.numero_pms} — ${perime ? 'état trop ancien, à vérifier dans StayNTouch' : (LIBELLE_ACCES[e.etat_acces] ?? e.etat_acces)}`,
    e.menage ? `Ménage : ${LIBELLE_MENAGE[e.menage] ?? e.menage}` : null,
    e.pickup ? 'Pickup : intervention signalée par la gouvernante' : null,
    e.depart_heure ? `Départ prévu : ${e.depart_heure}` : null,
    e.arrivee_heure ? `Arrivée prévue : ${e.arrivee_heure}` : null,
    e.hors_service_jusqu_au
      ? `Hors service jusqu’au ${new Date(e.hors_service_jusqu_au).toLocaleDateString('fr-FR')}`
      : null,
    `StayNTouch lu à ${heure(e.pms_le)}`,
  ].filter((x): x is string => x !== null)

  const moitie = (texte: string, mot: string, active: boolean) => (
    <span
      className={cn(
        'rounded-sm px-1',
        toneBadgeClasses(tonMot(mot)),
        !active && 'opacity-60',
        active && 'font-semibold',
      )}
    >
      {texte}
    </span>
  )

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className="inline-flex items-center gap-1 text-xs"
          aria-label={details.join('. ')}
        >
          {perime ? (
            <StatusBadge tone="neutral" className="border-dashed">
              ?
            </StatusBadge>
          ) : m.unique ? (
            moitie(m.matin, e.matin, true)
          ) : (
            <span className="inline-flex items-center gap-0.5">
              {moitie(m.matin, e.matin, enCours === 'matin')}
              <span className="text-muted-foreground">/</span>
              {moitie(m.apresMidi, e.apres_midi, enCours === 'apresMidi')}
            </span>
          )}
          {e.pickup && !perime && (
            <StatusBadge tone="orange" className="font-semibold">
              PICKUP
            </StatusBadge>
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {details.map((d) => (
          <span key={d} className="block">
            {d}
          </span>
        ))}
      </TooltipContent>
    </Tooltip>
  )
}

/** État courant des chambres du site, tenu à jour en temps réel. Vide hors des rôles concernés (D5). */
export function useEtatChambres(siteId: string | null) {
  const { data: role } = useCurrentRole()
  const concerne =
    !!role && (ROLES_CHAMBRES as readonly string[]).includes(role)
  useRealtimeRefresh('chambres_etat', stayntouchQueries.chambresAll())
  return useQuery({
    ...stayntouchQueries.chambres(concerne ? siteId : null),
  }).data
}

/**
 * Badges des chambres citées dans un texte de lieux (« Chambre 214, Chambre 109 »).
 * Rien si aucune chambre, si la personne ne voit pas l'occupation, ou si la chambre
 * n'a pas d'état StayNTouch.
 */
export function BadgesChambres({
  lieu,
  etats,
}: {
  lieu: string | null
  etats: Map<string, EtatChambre> | undefined
}) {
  if (!etats || etats.size === 0) return null
  const liste = numerosChambres(lieu)
    .map((n) => etats.get(n))
    .filter((e): e is EtatChambre => !!e)
  if (liste.length === 0) return null
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {liste.map((e) => (
        <BadgeChambre key={e.numero_pms} etat={e} />
      ))}
    </span>
  )
}
