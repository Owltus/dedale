/**
 * Client StayNTouch « maison », LECTURE SEULE (plan sync-stayntouch, étape 2).
 *
 * StayNTouch expose une API JSON interne (celle de son application web), relevée le
 * 06/12/2026 : connexion `login/search` + `login/submit`, renouvellement `auth/refresh`,
 * état des chambres `house/search.json`. Ce client fait ce que fait le navigateur, rien de plus.
 *
 * Garde-fous (non négociables, consignes PO) :
 *   - LISTE BLANCHE d'appels : aucune écriture vers StayNTouch n'est possible ;
 *   - connexion : UNE tentative ; si StayNTouch demande un code (2FA, SSO) → arrêt, état
 *     rendu à l'appelant, jamais de « renvoyer le code » ;
 *   - plafond de requêtes par instance (anti-boucle) ;
 *   - liste des chambres incomplète → erreur, jamais un état partiel présenté comme complet.
 * Jetons : le JWT (15 min) revient à chaque réponse dans l'en-tête `Auth-Token` ; le
 * `refresh_token` tourne à chaque renouvellement : l'appelant DOIT ranger `jetons` après usage.
 * L'adresse de l'API et l'UUID de l'hôtel viennent de la configuration (dépôt public).
 */
import { z } from 'npm:zod@3.23.8'
import type { ChambreBrute } from './acces.ts'

export type Jetons = { acces: string; renouvellement: string }
export type ResultatConnexion =
  | { etat: 'ok'; jetons: Jetons }
  | { etat: 'code_requis'; message: string }
  | { etat: 'refuse'; message: string }

export class SessionExpiree extends Error {
  constructor() {
    super('Session StayNTouch expirée : il faut se reconnecter.')
  }
}

/** Les seuls appels permis. Tout le reste (dont toute écriture) est refusé avant de partir. */
const PERMIS = new Set([
  'POST /login/search',
  'POST /login/submit',
  'POST /auth/refresh',
  'POST /house/search.json',
  'GET /api/business_dates/active',
])

const BASE_RE = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.stayntouch\.com$/

const chambreSchema = z.object({
  room_no: z.string().min(1),
  hk_status: z.object({ value: z.string() }).nullable(),
  service_status: z.object({ value: z.string(), end_date: z.string().nullish() }).nullable(),
  is_occupied: z.union([z.string(), z.boolean()]).nullable(),
  is_stayover: z.boolean().nullish(),
  is_on_hold: z.boolean().nullish(),
  reservation_status: z.string().nullish(),
  room_reservation_status: z.string().nullish(),
  arrival_date: z.string().nullish(),
  departure_date: z.string().nullish(),
  arrival_time: z.string().nullish(),
  departure_time: z.string().nullish(),
  is_late_checkout: z.union([z.string(), z.boolean()]).nullish(),
})
const rechercheSchema = z.object({
  data: z.object({ all_room_ids: z.array(z.number()), rooms: z.array(z.unknown()) }),
})

export type OptionsClient = {
  /** Adresse de l'API, ex. `https://pms-api.<région>.stayntouch.com`. */
  base: string
  hotelUuid: string
  jetons?: Jetons
  fetch?: typeof fetch
  plafond?: number
  trace?: (ligne: string) => void
}

export class StayNTouch {
  #base: string
  #hotel: string
  #jetons: Jetons | null
  #fetch: typeof fetch
  #plafond: number
  #trace?: (ligne: string) => void
  requetes = 0

  constructor(o: OptionsClient) {
    if (!BASE_RE.test(o.base)) throw new Error('Adresse StayNTouch invalide (https://…stayntouch.com attendu).')
    if (!/^[0-9a-f-]{36}$/i.test(o.hotelUuid)) throw new Error('UUID d’hôtel StayNTouch invalide.')
    this.#base = o.base
    this.#hotel = o.hotelUuid
    this.#jetons = o.jetons ?? null
    this.#fetch = o.fetch ?? fetch
    this.#plafond = o.plafond ?? 5
    this.#trace = o.trace
  }

  /** Jetons à jour (le JWT et le refresh_token changent au fil des appels) : à ranger après usage. */
  get jetons(): Jetons | null {
    return this.#jetons
  }

  async #req(methode: 'GET' | 'POST', chemin: string, corps?: unknown, authentifie = true): Promise<Response> {
    if (!PERMIS.has(`${methode} ${chemin}`)) throw new Error(`Appel StayNTouch non permis : ${methode} ${chemin}`)
    if (++this.requetes > this.#plafond) {
      throw new Error(`Plafond de ${this.#plafond} requêtes StayNTouch atteint — arrêt.`)
    }
    const headers = new Headers({
      accept: 'application/json',
      'x-requested-with': 'XMLHttpRequest',
      'x-auth-refresh': '1',
      'hotel-uuid': this.#hotel,
      'user-agent': 'Mozilla/5.0 (Dedale-synchro)',
    })
    if (authentifie && this.#jetons) headers.set('auth-token', this.#jetons.acces)
    if (corps !== undefined) headers.set('content-type', 'application/json;charset=UTF-8')
    const res = await this.#fetch(this.#base + chemin, {
      method: methode,
      headers,
      body: corps === undefined ? undefined : JSON.stringify(corps),
    })
    this.#trace?.(`${methode} ${res.status} ${chemin}`)
    const neuf = res.headers.get('auth-token')
    if (neuf && this.#jetons) this.#jetons = { ...this.#jetons, acces: neuf }
    return res
  }

  /**
   * UNE tentative de connexion. Ne renvoie jamais de code ni ne réessaie : si StayNTouch
   * demande un code ou une connexion SSO, l'appelant s'arrête et prévient le PO.
   */
  async connecter(email: string, motDePasse: string): Promise<ResultatConnexion> {
    const s = await this.#req('POST', '/login/search', { email }, false)
    if (!s.ok) {
      await s.body?.cancel()
      return { etat: 'refuse', message: `Compte StayNTouch introuvable (HTTP ${s.status}).` }
    }
    const recherche = (await s.json())?.data ?? {}
    if (recherche.found_sso) {
      return { etat: 'code_requis', message: 'Ce compte se connecte par SSO : connexion automatique impossible.' }
    }
    const r = await this.#req('POST', '/login/submit', {
      email,
      password: motDePasse,
      code: '',
      device_2fa_id: null,
      remember_2fa_device: false,
      is_alternative_code: false,
    }, false)
    const corps = r.ok ? await r.json() : (await r.body?.cancel(), null)
    if (!r.ok || corps?.status !== 'success') {
      return { etat: 'refuse', message: `Connexion StayNTouch refusée (HTTP ${r.status}).` }
    }
    const d = corps.data ?? {}
    if (d.use_two_factor && d.two_factor_enrolled && !d.code_verified) {
      return { etat: 'code_requis', message: 'StayNTouch demande un code de double authentification.' }
    }
    const acces = r.headers.get('auth-token')
    if (!acces || typeof d.refresh_token !== 'string') {
      return { etat: 'refuse', message: 'Réponse de connexion StayNTouch inattendue (jetons absents).' }
    }
    this.#jetons = { acces, renouvellement: d.refresh_token }
    return { etat: 'ok', jetons: this.#jetons }
  }

  /** Nouveau couple de jetons (les deux tournent). 401 → SessionExpiree. */
  async renouveler(): Promise<Jetons> {
    if (!this.#jetons) throw new SessionExpiree()
    const r = await this.#req('POST', '/auth/refresh', {
      access_token: this.#jetons.acces,
      refresh_token: this.#jetons.renouvellement,
    }, false)
    if (r.status === 401 || r.status === 403) {
      await r.body?.cancel()
      throw new SessionExpiree()
    }
    if (!r.ok) {
      await r.body?.cancel()
      throw new Error(`Renouvellement StayNTouch : HTTP ${r.status}`)
    }
    const d = await r.json()
    const j = d?.data ?? d
    if (typeof j?.access_token !== 'string' || typeof j?.refresh_token !== 'string') {
      throw new Error('Renouvellement StayNTouch : jetons absents de la réponse.')
    }
    this.#jetons = { acces: j.access_token, renouvellement: j.refresh_token }
    return this.#jetons
  }

  /** Requête authentifiée ; un 401 → UN renouvellement puis UNE nouvelle tentative. */
  async #lire(methode: 'GET' | 'POST', chemin: string, corps?: unknown): Promise<unknown> {
    if (!this.#jetons) throw new SessionExpiree()
    let r = await this.#req(methode, chemin, corps)
    if (r.status === 401) {
      await r.body?.cancel()
      await this.renouveler()
      r = await this.#req(methode, chemin, corps)
      if (r.status === 401) {
        await r.body?.cancel()
        throw new SessionExpiree()
      }
    }
    if (!r.ok) {
      await r.body?.cancel()
      throw new Error(`StayNTouch ${chemin} : HTTP ${r.status}`)
    }
    return await r.json()
  }

  /** Les chambres de l'hôtel, en UN appel. Liste incomplète → erreur. */
  async chambres(): Promise<ChambreBrute[]> {
    const brut = rechercheSchema.parse(
      await this.#lire('POST', '/house/search.json', { page: 1, per_page: 999, all_employees_selected: true }),
    )
    const chambres = brut.data.rooms.map((c) => chambreSchema.parse(c) as ChambreBrute)
    if (chambres.length < brut.data.all_room_ids.length) {
      throw new Error(`Liste StayNTouch incomplète : ${chambres.length} / ${brut.data.all_room_ids.length} chambres.`)
    }
    return chambres
  }

  /** Jour hôtelier en cours (AAAA-MM-JJ), qui peut différer du jour civil pendant la nuit. */
  async jourHotelier(): Promise<string> {
    const d = await this.#lire('GET', '/api/business_dates/active') as Record<string, unknown>
    const date = (d?.data as Record<string, unknown> | undefined)?.date ?? d?.date ?? d?.business_date
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error('Jour hôtelier StayNTouch illisible.')
    }
    return date
  }
}
