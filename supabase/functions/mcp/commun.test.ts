import { assertEquals } from 'jsr:@std/assert@1'
import { anneeBudgetEnPreparation, dateFr, enRetard } from './commun.ts'

// 01/01/2027 à 00:30 à Paris : encore le 31/12/2026 en UTC.
const REVEILLON = new Date('2026-12-31T23:30:00Z')

Deno.test('dateFr : date nue inchangée, semaine ISO juste en bord d’année', () => {
  assertEquals(dateFr('2027-01-01'), '01/01/2027 (S53)')
  assertEquals(dateFr('2027-01-04'), '04/01/2027 (S1)')
  assertEquals(dateFr('2024-12-30'), '30/12/2024 (S1)')
  assertEquals(dateFr(null), null)
})

Deno.test('dateFr : un horodatage est rendu au jour de Paris', () => {
  assertEquals(dateFr('2026-12-31T23:30:00+00:00'), '01/01/2027 (S53)')
  assertEquals(dateFr('2026-12-31T12:00:00.123456+00:00'), '31/12/2026 (S53)')
  // Sans fuseau, c'est déjà une heure locale : pas de conversion.
  assertEquals(dateFr('2026-12-31T23:30:00'), '31/12/2026 (S53)')
})

Deno.test('enRetard : compare au jour de Paris', () => {
  const ot = { statut: 'planifie', date_prevue: '2026-12-31', tolerance_jours: 0 }
  assertEquals(enRetard(ot, REVEILLON), true)
  assertEquals(enRetard({ ...ot, tolerance_jours: 1 }, REVEILLON), false)
  assertEquals(enRetard({ ...ot, statut: 'cloture' }, REVEILLON), false)
})

Deno.test('anneeBudgetEnPreparation : l’an prochain, à l’heure de Paris', () => {
  assertEquals(anneeBudgetEnPreparation(REVEILLON), 2028)
  assertEquals(anneeBudgetEnPreparation(new Date('2026-12-31T22:30:00Z')), 2027)
})
