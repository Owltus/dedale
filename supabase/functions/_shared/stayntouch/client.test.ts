import { assertEquals, assertRejects, assertThrows } from 'jsr:@std/assert@1'
import { SessionExpiree, StayNTouch } from './client.ts'

// Tout est FABRIQUÉ (dépôt public) : adresse, hôtel et jetons fictifs.
const BASE = 'https://pms-api.exemple.stayntouch.com'
const HOTEL = '00000000-0000-4000-8000-000000000000'

type Appel = { methode: string; chemin: string; corps: unknown; jeton: string | null }

function faux(reponses: ((a: Appel) => Response)[]) {
  const appels: Appel[] = []
  const f: typeof fetch = (input, init) => {
    const url = new URL(String(input))
    const h = new Headers(init?.headers)
    const a = {
      methode: init?.method ?? 'GET',
      chemin: url.pathname,
      corps: init?.body ? JSON.parse(String(init.body)) : undefined,
      jeton: h.get('auth-token'),
    }
    appels.push(a)
    const r = reponses.shift()
    if (!r) throw new Error('appel inattendu')
    return Promise.resolve(r(a))
  }
  return { f, appels }
}
const json = (corps: unknown, status = 200, entetes: Record<string, string> = {}) =>
  new Response(JSON.stringify(corps), { status, headers: { 'content-type': 'application/json', ...entetes } })
const chambre = (n: string) => ({
  room_no: n,
  hk_status: { value: 'CLEAN' },
  service_status: { value: 'IN_SERVICE', end_date: null },
  is_occupied: 'false',
  room_reservation_status: 'Not Reserved',
})

Deno.test('adresse et hôtel validés à la construction', () => {
  assertThrows(() => new StayNTouch({ base: 'https://evil.example.com', hotelUuid: HOTEL }))
  assertThrows(() => new StayNTouch({ base: BASE, hotelUuid: 'pas-un-uuid' }))
})

Deno.test('connexion : search puis submit, jetons lus (JWT en en-tête, refresh dans le corps)', async () => {
  const { f, appels } = faux([
    () => json({ data: { found_sso: false, use_two_factor: false } }),
    () => json({ status: 'success', data: { refresh_token: 'R1' } }, 200, { 'auth-token': 'A1' }),
  ])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f })
  const r = await c.connecter('compte@exemple.fr', 'secret')
  assertEquals(r, { etat: 'ok', jetons: { acces: 'A1', renouvellement: 'R1' } })
  assertEquals(appels.map((a) => a.chemin), ['/login/search', '/login/submit'])
})

Deno.test('connexion : code 2FA demandé → arrêt, UNE seule tentative (pas de renvoi de code)', async () => {
  const { f, appels } = faux([
    () => json({ data: {} }),
    () => json({ status: 'success', data: { use_two_factor: true, two_factor_enrolled: true, code_verified: false } }),
  ])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f })
  assertEquals((await c.connecter('compte@exemple.fr', 'secret')).etat, 'code_requis')
  assertEquals(appels.length, 2)
  assertEquals(c.jetons, null)
})

Deno.test('connexion : compte SSO → code_requis sans envoyer le mot de passe', async () => {
  const { f, appels } = faux([() => json({ data: { found_sso: true } })])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f })
  assertEquals((await c.connecter('compte@exemple.fr', 'secret')).etat, 'code_requis')
  assertEquals(appels.length, 1)
})

Deno.test('connexion refusée (mauvais mot de passe) → refuse, sans nouvelle tentative', async () => {
  const { f, appels } = faux([() => json({ data: {} }), () => json({ errors: ['x'] }, 400)])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f })
  assertEquals((await c.connecter('compte@exemple.fr', 'faux')).etat, 'refuse')
  assertEquals(appels.length, 2)
})

Deno.test('chambres : 1 appel, jeton envoyé et renouvelé par l’en-tête Auth-Token', async () => {
  const { f, appels } = faux([
    () =>
      json({ data: { all_room_ids: [1, 2], rooms: [chambre('101'), chambre('102')] } }, 200, { 'auth-token': 'A2' }),
  ])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f, jetons: { acces: 'A1', renouvellement: 'R1' } })
  const ch = await c.chambres()
  assertEquals(ch.map((x) => x.room_no), ['101', '102'])
  assertEquals(appels[0].jeton, 'A1')
  assertEquals(appels[0].corps, { page: 1, per_page: 999, all_employees_selected: true })
  assertEquals(c.jetons, { acces: 'A2', renouvellement: 'R1' })
})

Deno.test('chambres : liste incomplète → erreur, jamais un état partiel', async () => {
  const { f } = faux([() => json({ data: { all_room_ids: [1, 2, 3], rooms: [chambre('101')] } })])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f, jetons: { acces: 'A1', renouvellement: 'R1' } })
  await assertRejects(() => c.chambres(), Error, 'incomplète')
})

Deno.test('401 → UN renouvellement (les deux jetons tournent) puis UNE nouvelle tentative', async () => {
  const { f, appels } = faux([
    () => json({}, 401),
    () => json({ access_token: 'A9', refresh_token: 'R9' }),
    () => json({ data: { all_room_ids: [1], rooms: [chambre('101')] } }),
  ])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f, jetons: { acces: 'A1', renouvellement: 'R1' } })
  await c.chambres()
  assertEquals(appels.map((a) => a.chemin), ['/house/search.json', '/auth/refresh', '/house/search.json'])
  assertEquals(appels[1].corps, { access_token: 'A1', refresh_token: 'R1' })
  assertEquals(appels[2].jeton, 'A9')
  assertEquals(c.jetons, { acces: 'A9', renouvellement: 'R9' })
})

Deno.test('renouvellement refusé → SessionExpiree, sans boucle', async () => {
  const { f, appels } = faux([() => json({}, 401), () => json({}, 401)])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f, jetons: { acces: 'A1', renouvellement: 'R1' } })
  await assertRejects(() => c.chambres(), SessionExpiree)
  assertEquals(appels.length, 2)
})

Deno.test('sans jetons → SessionExpiree sans appeler StayNTouch', async () => {
  const { f, appels } = faux([])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f })
  await assertRejects(() => c.chambres(), SessionExpiree)
  assertEquals(appels.length, 0)
})

Deno.test('plafond de requêtes : arrêt net', async () => {
  const { f } = faux(Array.from({ length: 5 }, () => () => json({}, 401)))
  const c = new StayNTouch({
    base: BASE,
    hotelUuid: HOTEL,
    fetch: f,
    plafond: 1,
    jetons: { acces: 'A1', renouvellement: 'R1' },
  })
  await assertRejects(() => c.chambres(), Error, 'Plafond')
})

Deno.test('jour hôtelier : lu et validé', async () => {
  const { f } = faux([() => json({ date: '2030-01-15', status: 'ACTIVE' })])
  const c = new StayNTouch({ base: BASE, hotelUuid: HOTEL, fetch: f, jetons: { acces: 'A1', renouvellement: 'R1' } })
  assertEquals(await c.jourHotelier(), '2030-01-15')
})
