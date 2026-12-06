import type { StatusTone } from '@/components/common/status-badge'

/**
 * État des chambres StayNTouch (plan sync-stayntouch, D2-D5 ; migration 199).
 * Règles d'AFFICHAGE seulement : l'état lui-même est calculé côté serveur
 * (`_shared/stayntouch/acces.ts`) et rangé dans `chambres_etat`.
 */

/** Rôles qui voient l'occupation des chambres (D5) — la RLS le garantit, ceci évite une requête vide. */
export const ROLES_CHAMBRES = ['admin', 'manager', 'technicien'] as const

/** Au-delà, l'état est trop vieux pour décider d'entrer : « état inconnu » (une synchro a calé). */
export const FRAICHEUR_MAX_MS = 15 * 60 * 1000

/** Bascule matin → après-midi (D4 : location de midi à midi), heure de Paris. */
export const HEURE_BASCULE = 12

/** Couleurs de l'extension (D4), traduites en tokens sémantiques. */
const TON_MOT: Record<string, StatusTone> = {
  IN: 'destructive',
  INC: 'orange',
  OUT: 'success',
  DISPO: 'success',
  RECOUCHE: 'info',
  'HORS SERVICE': 'neutral',
  'DAY-USE': 'yellow',
}
export const tonMot = (mot: string): StatusTone => TON_MOT[mot] ?? 'neutral'

export const LIBELLE_MENAGE: Record<string, string> = {
  propre: 'Propre',
  sale: 'Sale',
  pickup: 'Pickup',
  inspectee: 'Inspectée',
}

export const LIBELLE_ACCES: Record<string, string> = {
  libre: 'Libre : accessible',
  liberee: 'Client parti : accessible',
  arrivee_attendue: 'Arrivée attendue : accessible jusqu’à l’arrivée',
  depart_attendu: 'Client encore là : après son départ',
  recouche: 'Recouche : seulement si le client l’a demandé',
  occupee: 'Occupée : pas d’accès',
  hors_service: 'Hors service : accessible',
  ne_pas_deranger: 'Ne pas déranger',
  inconnu: 'État inconnu',
}

/** Heure de Paris (0-23) d'un instant. */
export function heureParis(d: Date): number {
  const h = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: 'numeric',
    hourCycle: 'h23',
  })
    .formatToParts(d)
    .find((p) => p.type === 'hour')?.value
  return Number(h)
}

/** Moitié de journée en cours, à mettre en avant dans le badge. */
export const moitieEnCours = (d: Date): 'matin' | 'apresMidi' =>
  heureParis(d) < HEURE_BASCULE ? 'matin' : 'apresMidi'

export const estPerime = (pmsLe: string, maintenant: Date): boolean =>
  maintenant.getTime() - new Date(pmsLe).getTime() > FRAICHEUR_MAX_MS

/** Numéros des chambres citées dans un texte de lieux (« Chambre 214, Hall, Chambre 109 »). */
export function numerosChambres(lieu: string | null): string[] {
  if (!lieu) return []
  return [
    ...new Set(
      [...lieu.matchAll(/(?:^|,\s*)Chambre (\d{3,4})(?=,|$)/g)].map(
        (m) => m[1] ?? '',
      ),
    ),
  ]
}

/** Moitiés du badge, avec préfixes LATE / EARLY (D4). Identiques → un seul mot. */
export function moitiesBadge(e: {
  matin: string
  apres_midi: string
  late: boolean
  early: boolean
}): { matin: string; apresMidi: string; unique: boolean } {
  const matin = (e.late && e.matin === 'IN' ? 'LATE ' : '') + e.matin
  const apresMidi =
    (e.early && (e.apres_midi === 'IN' || e.apres_midi === 'INC')
      ? 'EARLY '
      : '') + e.apres_midi
  return { matin, apresMidi, unique: matin === apresMidi }
}
