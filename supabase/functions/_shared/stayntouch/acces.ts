/**
 * État d'une chambre StayNTouch → « peut-on y aller ? » (plan sync-stayntouch, étape 2).
 *
 * Fonctions PURES : aucune date « maintenant » cachée, le jour hôtelier est passé
 * par l'appelant. Règle validée par le PO le 06/12/2026 :
 *   - D2 : recouche = PAS d'accès (le client est peut-être là), sauf demande du client ;
 *   - D3 : pickup = signal d'intervention posé par la gouvernante → drapeau mis en avant,
 *          il ne change pas l'accès ;
 *   - D4 : libellé matin / après-midi façon extension (« IN / INC »), bascule à 12 h.
 *
 * Contrairement à l'ancienne extension, aucune heure ne décide de l'état : c'est le PMS
 * (départ fait, arrivée faite…) qui fait foi. L'heure de 12 h ne sert qu'aux préfixes
 * LATE / EARLY et à savoir quelle moitié du badge mettre en avant (côté front).
 *
 * Points encore à confirmer sur données réelles (étape 4, mode « photo ») :
 * le format exact de `room_reservation_status` quand deux réservations se suivent
 * (« Due Out / Due In » ?), le format des heures, et le sens de `is_on_hold` (A7).
 * Le code accepte donc plusieurs formes et le dit dans les tests.
 */

/** Heure de bascule matin → après-midi (D4 : location de midi à midi). */
export const BASCULE_MIDI = 12 * 60

export type ChambreBrute = {
  room_no: string
  hk_status: { value: string } | null
  service_status: { value: string; end_date?: string | null } | null
  is_occupied: string | boolean | null
  is_stayover?: boolean | null
  is_on_hold?: boolean | null
  reservation_status?: string | null
  room_reservation_status?: string | null
  arrival_date?: string | null
  departure_date?: string | null
  arrival_time?: string | null
  departure_time?: string | null
  is_late_checkout?: string | boolean | null
}

export type EtatAcces =
  | 'libre'
  | 'liberee'
  | 'arrivee_attendue'
  | 'depart_attendu'
  | 'recouche'
  | 'occupee'
  | 'hors_service'
  | 'ne_pas_deranger'
  | 'inconnu'

export type Menage = 'propre' | 'sale' | 'pickup' | 'inspectee'

/** Mots du badge, repris de l'extension (D4). */
export type Mot = 'IN' | 'INC' | 'OUT' | 'DISPO' | 'RECOUCHE' | 'HORS SERVICE' | 'DAY-USE' | '?'

export type Acces = {
  numero: string
  etat: EtatAcces
  /** true = on peut y aller, false = non, null = on ne sait pas. */
  accessible: boolean | null
  menage: Menage | null
  /** D3 : la gouvernante signale une petite intervention. */
  pickup: boolean
  matin: Mot
  apresMidi: Mot
  /** Départ tardif accordé : préfixe LATE sur la moitié « matin ». */
  late: boolean
  /** Arrivée avant midi : préfixe EARLY sur la moitié « après-midi ». */
  early: boolean
  horsServiceJusquAu: string | null
}

export type Options = {
  /** Jour hôtelier (AAAA-MM-JJ, heure de Paris) : sert à reconnaître départ et arrivée du jour. */
  jour: string
  /** `is_on_hold` veut-il dire « ne pas déranger » ? Faux tant que A7 n'est pas confirmé. */
  onHoldEstNePasDeranger?: boolean
}

const MENAGE: Record<string, Menage> = { CLEAN: 'propre', DIRTY: 'sale', PICKUP: 'pickup', INSPECTED: 'inspectee' }

const vrai = (v: string | boolean | null | undefined) => v === true || v === 'true'

/** Les libellés de réservation, découpés (« Due Out / Due In » → 2 jetons), en minuscules. */
function jetons(s: string | null | undefined): string[] {
  return (s ?? '').split('/').map((x) => x.trim().toLowerCase()).filter(Boolean)
}

/** « 14:00 », « 2:00 pm », « 02:00 PM » → minutes depuis minuit ; null si illisible. */
export function minutes(h: string | null | undefined): number | null {
  const m = /^\s*(\d{1,2}):(\d{2})\s*([ap]m)?\s*$/i.exec(h ?? '')
  if (!m) return null
  let hh = Number(m[1])
  const mm = Number(m[2])
  const ap = m[3]?.toLowerCase()
  if (ap === 'pm' && hh < 12) hh += 12
  if (ap === 'am' && hh === 12) hh = 0
  if (hh > 23 || mm > 59) return null
  return hh * 60 + mm
}

export function accesChambre(c: ChambreBrute, o: Options): Acces {
  const j = jetons(c.room_reservation_status)
  const a = (mot: string) => j.some((t) => t === mot)
  const occupee = vrai(c.is_occupied)
  const horsService = !!c.service_status && c.service_status.value !== 'IN_SERVICE'
  const departFait = c.reservation_status === 'CHECKEDOUT' || a('departed')
  const departDuJour = a('due out') || (occupee && c.departure_date === o.jour)
  const arriveeFaite = a('arrived')
  const arriveeAttendue = a('due in') || a('arrival') || (!occupee && c.reservation_status === 'RESERVED')
  const recouche = vrai(c.is_stayover) || a('stayover') ||
    (occupee && !!c.arrival_date && !!c.departure_date && c.arrival_date < o.jour && c.departure_date > o.jour)
  // « Due out / Arrival » : DEUX réservations (le client qui part, le suivant qui arrive).
  // Dates et heures du brut ne disent alors pas à qui elles sont : pas de day-use déduit,
  // pas de late / early tiré des heures (vu en prod le 07/12/2026 : 8 chambres prises à tort en day-use).
  const deuxResas = (a('due out') || a('departed')) && (a('arrival') || a('due in'))
  const dayUse = !deuxResas && !!c.arrival_date && c.arrival_date === o.jour && c.departure_date === o.jour
  const nePasDeranger = !!o.onHoldEstNePasDeranger && c.is_on_hold === true
  const menage = (c.hk_status && MENAGE[c.hk_status.value]) ?? null

  const base = {
    numero: c.room_no,
    menage,
    pickup: menage === 'pickup',
    late: false,
    early: false,
    horsServiceJusquAu: horsService ? (c.service_status?.end_date ?? null) : null,
  }
  const res = (etat: EtatAcces, accessible: boolean | null, matin: Mot, apresMidi: Mot): Acces => ({
    ...base,
    etat,
    accessible,
    matin,
    apresMidi,
  })

  const depart = minutes(c.departure_time)
  const arrivee = minutes(c.arrival_time)
  const late = vrai(c.is_late_checkout) || (!deuxResas && depart !== null && depart > BASCULE_MIDI)
  const early = !deuxResas && arrivee !== null && arrivee < BASCULE_MIDI
  const ensuite: Mot = arriveeAttendue ? 'INC' : 'DISPO'

  // La première règle vraie l'emporte (tableau de l'étape 2).
  if (nePasDeranger) return res('ne_pas_deranger', false, 'IN', 'IN')
  if (horsService) return res('hors_service', true, 'HORS SERVICE', 'HORS SERVICE')
  if (dayUse && (occupee || arriveeFaite)) return res('occupee', false, 'DAY-USE', 'DAY-USE')
  if (recouche) return res('recouche', false, 'RECOUCHE', 'RECOUCHE')
  if (occupee && departDuJour && !departFait) {
    return { ...res('depart_attendu', false, 'IN', ensuite), late, early: early && arriveeAttendue }
  }
  if (occupee && arriveeFaite) return { ...res('occupee', false, 'DISPO', 'IN'), early }
  if (occupee) return res('occupee', false, 'IN', 'IN')
  if (departFait) return { ...res('liberee', true, 'OUT', ensuite), early: early && arriveeAttendue }
  if (arriveeAttendue) return { ...res('arrivee_attendue', true, 'DISPO', 'INC'), early }
  if (j.length === 0 || a('not reserved')) return res('libre', true, 'DISPO', 'DISPO')
  return res('inconnu', null, '?', '?')
}

/** Texte du badge : « DISPO », « IN / INC », « LATE IN / EARLY INC ». */
export function texteBadge(x: Pick<Acces, 'matin' | 'apresMidi' | 'late' | 'early'>): string {
  const matin = (x.late && x.matin === 'IN' ? 'LATE ' : '') + x.matin
  const aprem = (x.early && (x.apresMidi === 'IN' || x.apresMidi === 'INC') ? 'EARLY ' : '') + x.apresMidi
  return matin === aprem ? matin : `${matin} / ${aprem}`
}
