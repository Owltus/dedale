import { assertEquals } from 'jsr:@std/assert@1'
import { jourParis } from './date.ts'

Deno.test('jourParis : date civile à Paris (minuit passé à Paris, pas encore en UTC)', () => {
  assertEquals(jourParis(new Date('2030-01-15T23:30:00Z')), '2030-01-16')
  assertEquals(jourParis(new Date('2026-12-31T22:59:00Z')), '2026-12-31')
  assertEquals(jourParis(new Date('2026-12-31T23:30:00Z')), '2027-01-01')
})
