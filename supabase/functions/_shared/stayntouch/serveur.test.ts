import { assertEquals } from 'jsr:@std/assert@1'
import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import { type Connexion, jourParis, lireAdresse, lireChambres, masquer } from './serveur.ts'

// Tout est FABRIQUÉ (dépôt public) : site, hôtel, compte et jetons fictifs.
const SITE = '11111111-1111-4111-8111-111111111111'
const HOTEL = '00000000-0000-4000-8000-000000000000'
const C: Connexion = {
  site_id: SITE,
  base: 'https://pms-api.exemple.stayntouch.com',
  hotel_uuid: HOTEL,
  etat: 'ok',
  message: null,
}

/** Faux client Supabase : un coffre en mémoire derrière les RPC stayntouch_secret_*. */
function fauxSb(coffre: Record<string, unknown>) {
  const ecrits: string[] = []
  const sb = {
    rpc(nom: string, a: { p_nom: string; p_valeur?: string | null }) {
      if (nom === 'stayntouch_secret_lire') {
        const v = coffre[a.p_nom]
        return Promise.resolve({ data: v === undefined ? null : JSON.stringify(v), error: null })
      }
      if (nom === 'stayntouch_secret_ecrire') {
        ecrits.push(a.p_nom)
        coffre[a.p_nom] = a.p_valeur ? JSON.parse(a.p_valeur) : undefined
        return Promise.resolve({ data: null, error: null })
      }
      throw new Error(`rpc inattendue ${nom}`)
    },
  }
  return { sb: sb as unknown as SupabaseClient, ecrits }
}

const json = (corps: unknown, status = 200, entetes: Record<string, string> = {}) =>
  new Response(JSON.stringify(corps), { status, headers: { 'content-type': 'application/json', ...entetes } })
const CHAMBRES = {
  data: {
    all_room_ids: [1],
    rooms: [{
      room_no: '900',
      hk_status: { value: 'PICKUP' },
      service_status: { value: 'IN_SERVICE' },
      is_occupied: 'false',
      room_reservation_status: 'Not Reserved',
      guest_details: { adults: 2 },
    }],
  },
}

function fauxFetch(routes: Record<string, ((n: number) => Response)>) {
  const appels: string[] = []
  const f: typeof fetch = (input) => {
    const chemin = new URL(String(input)).pathname
    appels.push(chemin)
    const r = routes[chemin]
    if (!r) throw new Error(`appel inattendu ${chemin}`)
    return Promise.resolve(r(appels.filter((a) => a === chemin).length))
  }
  return { f, appels }
}

Deno.test('lireAdresse : adresse de l’application → API de la région + hôtel ; le reste est refusé', () => {
  assertEquals(lireAdresse(`https://app.eu1.stayntouch.com/staff/h/${HOTEL}/dashboard`), {
    base: 'https://pms-api.prodeu2-eufr.stayntouch.com',
    hotelUuid: HOTEL,
  })
  assertEquals(lireAdresse(`https://app.inconnue.stayntouch.com/staff/h/${HOTEL}`), null)
  assertEquals(lireAdresse(`http://app.eu1.stayntouch.com/staff/h/${HOTEL}`), null)
  assertEquals(lireAdresse('https://app.eu1.stayntouch.com/login'), null)
  assertEquals(lireAdresse('pas une adresse'), null)
})

Deno.test('masquer : on reconnaît le compte sans l’afficher', () => {
  assertEquals(masquer('prenom@exemple.fr'), 'p…@exemple.fr')
})

Deno.test('jourParis : date civile à Paris (minuit passé à Paris, pas encore en UTC)', () => {
  assertEquals(jourParis(new Date('2030-01-15T23:30:00Z')), '2030-01-16')
})

Deno.test('lecture : jetons rangés → chambres lues, jeton renouvelé RANGÉ, aucune donnée client', async () => {
  const coffre: Record<string, unknown> = { [`stayntouch_session_${SITE}`]: { acces: 'A1', renouvellement: 'R1' } }
  const { sb } = fauxSb(coffre)
  const { f, appels } = fauxFetch({
    '/api/business_dates/active': () => json({ date: '2030-01-15' }),
    '/house/search.json': () => json(CHAMBRES, 200, { 'auth-token': 'A2' }),
  })
  const r = await lireChambres(sb, C, { motDePasseAdmis: true, fetch: f })
  if (!('chambres' in r)) throw new Error('lecture attendue')
  assertEquals(r.chambres[0].acces.pickup, true)
  assertEquals('guest_details' in r.chambres[0].brut, false)
  assertEquals(appels, ['/api/business_dates/active', '/house/search.json'])
  assertEquals(coffre[`stayntouch_session_${SITE}`], { acces: 'A2', renouvellement: 'R1' })
})

Deno.test('jeton de renouvellement refusé → UNE connexion par mot de passe, jetons neufs rangés', async () => {
  const coffre: Record<string, unknown> = {
    [`stayntouch_session_${SITE}`]: { acces: 'A1', renouvellement: 'R1' },
    [`stayntouch_identifiants_${SITE}`]: { identifiant: 'compte@exemple.fr', mot_de_passe: 'secret' },
  }
  const { sb } = fauxSb(coffre)
  const { f, appels } = fauxFetch({
    '/api/business_dates/active': (n) => n === 1 ? json({}, 401) : json({ date: '2030-01-15' }),
    '/auth/refresh': () => json({}, 401),
    '/login/search': () => json({ data: {} }),
    '/login/submit': () => json({ status: 'success', data: { refresh_token: 'R5' } }, 200, { 'auth-token': 'A5' }),
    '/house/search.json': () => json(CHAMBRES),
  })
  const r = await lireChambres(sb, C, { motDePasseAdmis: true, fetch: f })
  assertEquals('chambres' in r, true)
  assertEquals(appels.filter((a) => a === '/login/submit').length, 1)
  assertEquals(coffre[`stayntouch_session_${SITE}`], { acces: 'A5', renouvellement: 'R5' })
})

Deno.test('mot de passe refusé → erreur, sans 2e tentative', async () => {
  const { sb } = fauxSb({
    [`stayntouch_identifiants_${SITE}`]: { identifiant: 'compte@exemple.fr', mot_de_passe: 'faux' },
  })
  const { f, appels } = fauxFetch({
    '/login/search': () => json({ data: {} }),
    '/login/submit': () => json({ errors: ['x'] }, 400),
  })
  const r = await lireChambres(sb, C, { motDePasseAdmis: true, fetch: f })
  assertEquals('issue' in r && r.issue.etat, 'erreur')
  assertEquals(appels, ['/login/search', '/login/submit'])
})

Deno.test('code demandé (2FA) → code_requis, arrêt', async () => {
  const { sb } = fauxSb({
    [`stayntouch_identifiants_${SITE}`]: { identifiant: 'compte@exemple.fr', mot_de_passe: 'secret' },
  })
  const { f } = fauxFetch({
    '/login/search': () => json({ data: {} }),
    '/login/submit': () =>
      json({ status: 'success', data: { use_two_factor: true, two_factor_enrolled: true, code_verified: false } }),
  })
  const r = await lireChambres(sb, C, { motDePasseAdmis: true, fetch: f })
  assertEquals(!('chambres' in r) && r.issue.etat, 'code_requis')
})

Deno.test('jetons qui ont tourné puis panne → jetons quand même RANGÉS (sinon session perdue)', async () => {
  const coffre: Record<string, unknown> = { [`stayntouch_session_${SITE}`]: { acces: 'A1', renouvellement: 'R1' } }
  const { sb } = fauxSb(coffre)
  const { f } = fauxFetch({
    '/api/business_dates/active': () => json({}, 401),
    '/auth/refresh': () => json({ access_token: 'A7', refresh_token: 'R7' }),
    '/house/search.json': () => json({}, 500),
  })
  // Le 1er appel tombe en 401, les jetons tournent, puis StayNTouch reste en panne :
  // les jetons neufs doivent être gardés quoi qu'il arrive (l'ancien refresh_token est mort).
  await lireChambres(sb, C, { motDePasseAdmis: false, fetch: f })
  assertEquals(coffre[`stayntouch_session_${SITE}`], { acces: 'A7', renouvellement: 'R7' })
})
