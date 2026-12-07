import { cn } from '@/lib/utils'
import { numerosChambres } from '../etat'
import type { EtatChambre } from '../queries'
import { BadgeChambre, CLASSE_PICKUP } from './badge-chambre'

/**
 * Chambre d'une ligne (ex. tâche d'un travaux) avec son état StayNTouch : le
 * nom (orange si pickup) puis le badge « IN / INC ». Rien si le lieu n'est pas
 * une chambre, ou si son état n'est pas connu (rôle sans accès, pas de synchro).
 */
export function ChambreEtat({
  nom,
  etats,
}: {
  nom: string | null | undefined
  etats: Map<string, EtatChambre> | undefined
}) {
  if (!nom || !etats) return null
  const e = numerosChambres(nom)
    .map((n) => etats.get(n))
    .find((x) => !!x)
  if (!e) return null
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-xs">
      <span className={cn('text-muted-foreground', e.pickup && CLASSE_PICKUP)}>
        {nom}
        {e.pickup && <span className="sr-only"> (pickup)</span>}
      </span>
      <BadgeChambre etat={e} />
    </span>
  )
}
