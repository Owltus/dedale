import { assertEquals } from 'jsr:@std/assert@1'
import { accesChambre, type ChambreBrute, minutes, texteBadge } from './acces.ts'

// Chambres FABRIQUÉES (dépôt public) : numéros fictifs, aucune donnée client.
const JOUR = '2030-01-15'
const VEILLE = '2030-01-14'
const LENDEMAIN = '2030-01-16'

function chambre(p: Partial<ChambreBrute> = {}): ChambreBrute {
  return {
    room_no: '900',
    hk_status: { value: 'CLEAN' },
    service_status: { value: 'IN_SERVICE', end_date: null },
    is_occupied: 'false',
    is_stayover: false,
    is_on_hold: false,
    reservation_status: null,
    room_reservation_status: 'Not Reserved',
    arrival_date: null,
    departure_date: null,
    arrival_time: null,
    departure_time: null,
    is_late_checkout: false,
    ...p,
  }
}
const acces = (p: Partial<ChambreBrute>, onHold = false) =>
  accesChambre(chambre(p), { jour: JOUR, onHoldEstNePasDeranger: onHold })

Deno.test('libre : non réservée → DISPO, accessible', () => {
  const r = acces({})
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['libre', true, 'DISPO'])
})

Deno.test('hors service → accessible (la chambre est vide), même si marquée occupée', () => {
  const r = acces({ service_status: { value: 'OUT_OF_ORDER', end_date: LENDEMAIN }, is_occupied: 'true' })
  assertEquals([r.etat, r.accessible, r.horsServiceJusquAu, texteBadge(r)], [
    'hors_service',
    true,
    LENDEMAIN,
    'HORS SERVICE',
  ])
  assertEquals(acces({ service_status: { value: 'OUT_OF_SERVICE' } }).etat, 'hors_service')
})

Deno.test('D2 : recouche → PAS accessible, par drapeau, par libellé ou par dates', () => {
  for (
    const p of [
      { is_stayover: true, is_occupied: 'true' },
      { room_reservation_status: 'Stayover', is_occupied: 'true' },
      { is_occupied: 'true', arrival_date: VEILLE, departure_date: LENDEMAIN, room_reservation_status: '' },
      // client sorti (non « occupée ») mais séjour en cours : toujours recouche, il peut revenir
      { is_stayover: true, is_occupied: 'false' },
    ] as Partial<ChambreBrute>[]
  ) {
    const r = acces(p)
    assertEquals([r.etat, r.accessible, texteBadge(r)], ['recouche', false, 'RECOUCHE'])
  }
})

Deno.test('départ attendu, client encore là, sans arrivée → IN / DISPO, non accessible', () => {
  const r = acces({ is_occupied: 'true', room_reservation_status: 'Due Out', departure_date: JOUR })
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['depart_attendu', false, 'IN / DISPO'])
})

Deno.test('départ attendu puis arrivée → IN / INC ; LATE si départ tardif ; heures ambiguës, pas d’EARLY déduit', () => {
  const r = acces({
    is_occupied: 'true',
    room_reservation_status: 'Due Out / Due In',
    departure_date: JOUR,
    is_late_checkout: 'true',
  })
  assertEquals([r.etat, texteBadge(r)], ['depart_attendu', 'LATE IN / INC'])
  const r2 = acces({
    is_occupied: 'true',
    room_reservation_status: 'Due Out / Due In',
    departure_date: JOUR,
    arrival_time: '10:30 am',
  })
  // Deux réservations : l'heure du brut n'est pas forcément celle de l'arrivée (vu en prod 07/12/2026).
  assertEquals(texteBadge(r2), 'IN / INC')
})

Deno.test('départ fait → accessible : OUT / DISPO, ou OUT / INC si une arrivée suit (à faire vite)', () => {
  const r = acces({ reservation_status: 'CHECKEDOUT', room_reservation_status: 'Departed' })
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['liberee', true, 'OUT / DISPO'])
  const r2 = acces({ reservation_status: 'CHECKEDOUT', room_reservation_status: 'Departed / Due In' })
  assertEquals([r2.etat, texteBadge(r2)], ['liberee', 'OUT / INC'])
})

Deno.test('arrivée attendue, client pas encore là → accessible jusqu’à l’arrivée : DISPO / INC', () => {
  const r = acces({ room_reservation_status: 'Due In', reservation_status: 'RESERVED', arrival_date: JOUR })
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['arrivee_attendue', true, 'DISPO / INC'])
})

Deno.test('client arrivé aujourd’hui → non accessible : DISPO / IN', () => {
  const r = acces({
    is_occupied: 'true',
    reservation_status: 'CHECKEDIN',
    room_reservation_status: 'Arrived',
    arrival_date: JOUR,
    departure_date: LENDEMAIN,
  })
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['occupee', false, 'DISPO / IN'])
})

Deno.test('occupée sans autre information → IN, non accessible', () => {
  const r = acces({ is_occupied: true, room_reservation_status: '' })
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['occupee', false, 'IN'])
})

Deno.test('day-use (arrivée et départ le même jour, client là) → DAY-USE, non accessible', () => {
  const r = acces({ is_occupied: 'true', arrival_date: JOUR, departure_date: JOUR, room_reservation_status: 'Arrived' })
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['occupee', false, 'DAY-USE'])
})

Deno.test('D3 : pickup = drapeau mis en avant, sans changer l’accès', () => {
  const r = acces({ hk_status: { value: 'PICKUP' } })
  assertEquals([r.etat, r.accessible, r.pickup, r.menage], ['libre', true, true, 'pickup'])
  const r2 = acces({ hk_status: { value: 'PICKUP' }, is_stayover: true, is_occupied: 'true' })
  assertEquals([r2.etat, r2.accessible, r2.pickup], ['recouche', false, true])
  assertEquals(acces({ hk_status: { value: 'DIRTY' } }).menage, 'sale')
  assertEquals(acces({ hk_status: { value: 'INSPECTED' } }).menage, 'inspectee')
  assertEquals(acces({ hk_status: { value: 'INCONNU' } }).menage, null)
})

Deno.test('A7 : is_on_hold ignoré tant que non confirmé, sinon ne pas déranger', () => {
  assertEquals(acces({ is_on_hold: true }).etat, 'libre')
  const r = acces({ is_on_hold: true, is_occupied: 'true' }, true)
  assertEquals([r.etat, r.accessible], ['ne_pas_deranger', false])
})

Deno.test('libellé inconnu → état inconnu, accès null (jamais « dispo » par défaut, contrairement à l’extension)', () => {
  const r = acces({ room_reservation_status: 'Quelque chose de nouveau' })
  assertEquals([r.etat, r.accessible, texteBadge(r)], ['inconnu', null, '?'])
})

Deno.test('minutes : formats 24 h et 12 h, illisible → null', () => {
  assertEquals(minutes('14:00'), 840)
  assertEquals(minutes('2:00 pm'), 840)
  assertEquals(minutes('12:15 AM'), 15)
  assertEquals(minutes('12:00 pm'), 720)
  assertEquals(minutes('25:00'), null)
  assertEquals(minutes(null), null)
})

Deno.test('« Due out / Arrival » (départ puis arrivée le même jour) → IN / INC, pas DAY-USE', () => {
  const r = accesChambre({
    room_no: '113',
    room_reservation_status: 'Due out / Arrival',
    is_occupied: 'true',
    is_stayover: false,
    reservation_status: 'RESERVED',
    arrival_date: '2026-12-07',
    arrival_time: '02:00 pm',
    departure_date: '2026-12-07',
    departure_time: '02:00 pm',
    is_late_checkout: 'false',
    hk_status: { value: 'DIRTY' },
    service_status: { value: 'IN_SERVICE', end_date: null },
  }, { jour: '2026-12-07' })
  assertEquals([r.etat, r.accessible, r.matin, r.apresMidi, r.late], ['depart_attendu', false, 'IN', 'INC', false])
})
