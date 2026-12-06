/**
 * Côté serveur de l'état des chambres StayNTouch (plan sync-stayntouch, étape 4 ; migration 199).
 *
 * Une connexion PAR SITE (`stayntouch_connexions`), réglée dans Dédale par l'admin, le
 * manager ou le technicien du site. Identifiants et jetons vivent dans le coffre chiffré
 * (`stayntouch_identifiants_<site>`, `stayntouch_session_<site>`), lus et écrits par la
 * clé de service seulement ; l'application ne les relit jamais.
 *
 * Consignes PO non négociables, tenues ici :
 *   - StayNTouch en LECTURE SEULE (liste blanche du client) ;
 *   - UNE tentative de connexion par appel, jamais de boucle ; le mot de passe ne sert
 *     qu'à la 1re connexion et quand le jeton de renouvellement est refusé ;
 *   - code demandé (2FA / SSO) → arrêt, état « code_requis », le PO décide ;
 *   - les jetons TOURNENT : ils sont rangés après chaque passage, même en erreur.
 */
import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import { type Acces, accesChambre, type ChambreBrute } from './acces.ts'
import { type Jetons, SessionExpiree, StayNTouch } from './client.ts'

export type EtatConnexion = 'jamais_connecte' | 'ok' | 'code_requis' | 'pause' | 'erreur'

export type Connexion = {
  site_id: string
  base: string
  hotel_uuid: string
  etat: EtatConnexion
  message: string | null
}

type Identifiants = { identifiant: string; mot_de_passe: string }
export type Issue = { etat: EtatConnexion; message: string }

export class ErreurSaisie extends Error {}

export const raison = (e: unknown) => (e instanceof Error ? e.message : String(e))

/**
 * Adresse de l'application StayNTouch (celle de la barre du navigateur) → API de la région.
 * L'API n'est pas sur le même domaine que l'application : correspondance relevée le 06/12/2026
 * dans le code public de StayNTouch. Une région inconnue est refusée plutôt que devinée.
 */
const API_PAR_APPLICATION: Record<string, string> = {
  'app.eu1.stayntouch.com': 'https://pms-api.prodeu2-eufr.stayntouch.com',
}

/** « https://app.eu1.stayntouch.com/staff/h/<uuid>… » → { base de l'API, uuid de l'hôtel }. */
export function lireAdresse(adresse: string): { base: string; hotelUuid: string } | null {
  let u: URL
  try {
    u = new URL(adresse.trim())
  } catch {
    return null
  }
  const base = API_PAR_APPLICATION[u.hostname]
  const hotelUuid = u.pathname.match(/\/staff\/h\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i)?.[1]
  if (u.protocol !== 'https:' || !base || !hotelUuid) return null
  return { base, hotelUuid: hotelUuid.toLowerCase() }
}

export function clientServeur(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL')
  const cle = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !cle) throw new Error('Configuration serveur incomplète.')
  return createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } })
}

export async function lireConnexion(sb: SupabaseClient, site: string): Promise<Connexion | null> {
  const { data, error } = await sb.from('stayntouch_connexions')
    .select('site_id, base, hotel_uuid, etat, message').eq('site_id', site).maybeSingle()
  if (error) throw new Error(`Connexion StayNTouch illisible : ${error.message}`)
  return data as Connexion | null
}

export async function majConnexion(sb: SupabaseClient, site: string, champs: Record<string, unknown>) {
  const { error } = await sb.from('stayntouch_connexions')
    .update({ ...champs, maj_le: new Date().toISOString() }).eq('site_id', site)
  if (error) throw new Error(`Connexion StayNTouch non enregistrée : ${error.message}`)
}

async function lireSecret<T>(sb: SupabaseClient, nom: string): Promise<T | null> {
  const { data, error } = await sb.rpc('stayntouch_secret_lire', { p_nom: nom })
  if (error) throw new Error(`Coffre illisible : ${error.message}`)
  return data ? (JSON.parse(data as string) as T) : null
}

async function ecrireSecret(sb: SupabaseClient, nom: string, valeur: unknown | null) {
  const { error } = await sb.rpc('stayntouch_secret_ecrire', {
    p_nom: nom,
    p_valeur: valeur === null ? null : JSON.stringify(valeur),
  })
  if (error) throw new Error(`Coffre non enregistré : ${error.message}`)
}

export async function lireCleTache(sb: SupabaseClient): Promise<string | null> {
  const { data, error } = await sb.rpc('stayntouch_secret_lire', { p_nom: 'stayntouch_cle_tache' })
  if (error) throw new Error(`Coffre illisible : ${error.message}`)
  return (data as string | null) ?? null
}

const lireJetons = (sb: SupabaseClient, site: string) => lireSecret<Jetons>(sb, `stayntouch_session_${site}`)
const ecrireJetons = (sb: SupabaseClient, site: string, j: Jetons | null) =>
  ecrireSecret(sb, `stayntouch_session_${site}`, j)

export async function prendreVerrou(sb: SupabaseClient, site: string, secondes: number): Promise<boolean> {
  const { data, error } = await sb.rpc('stayntouch_verrou_prendre', { p_site: site, p_secondes: secondes })
  if (error) throw new Error(`Verrou StayNTouch : ${error.message}`)
  return data === true
}

export async function rendreVerrou(sb: SupabaseClient, site: string) {
  await sb.rpc('stayntouch_verrou_rendre', { p_site: site })
}

/** « p…@exemple.fr » : assez pour reconnaître le compte, sans afficher l'adresse. */
export function masquer(identifiant: string): string {
  const i = identifiant.indexOf('@')
  if (i < 0) return `${identifiant.slice(0, 1)}…`
  return `${identifiant.slice(0, 1)}…${identifiant.slice(i)}`
}

/**
 * Enregistre la connexion d'un site. Mot de passe absent = on garde l'ancien. Adresse ou
 * compte changés → jetons effacés, état « jamais connecté » (rien n'est tenté ici).
 */
export async function enregistrer(
  sb: SupabaseClient,
  site: string,
  par: string,
  saisie: { adresse: string; identifiant: string; motDePasse: string | null },
): Promise<Issue> {
  const a = lireAdresse(saisie.adresse)
  if (!a) {
    throw new ErreurSaisie(
      'Adresse non reconnue : colle l’adresse de StayNTouch une fois connecté (https://app.eu1.stayntouch.com/staff/h/…).',
    )
  }
  const identifiant = saisie.identifiant.trim()
  if (!identifiant) throw new ErreurSaisie('L’identifiant StayNTouch (e-mail) est obligatoire.')

  const avant = await lireConnexion(sb, site)
  const anciens = await lireSecret<Identifiants>(sb, `stayntouch_identifiants_${site}`)
  const motDePasse = saisie.motDePasse ?? anciens?.mot_de_passe ?? ''
  if (!motDePasse) throw new ErreurSaisie('Le mot de passe StayNTouch est obligatoire pour une première connexion.')

  const change = !avant || avant.base !== a.base || avant.hotel_uuid !== a.hotelUuid || !anciens ||
    anciens.identifiant !== identifiant || (saisie.motDePasse !== null && saisie.motDePasse !== anciens.mot_de_passe)
  const maintenant = new Date().toISOString()
  const { error } = await sb.from('stayntouch_connexions').upsert({
    site_id: site,
    base: a.base,
    hotel_uuid: a.hotelUuid,
    compte_masque: masquer(identifiant),
    regle_par: par,
    regle_le: maintenant,
    maj_le: maintenant,
    ...(change ? { etat: 'jamais_connecte', message: null } : {}),
  }, { onConflict: 'site_id' })
  if (error) throw new Error(`Connexion StayNTouch non enregistrée : ${error.message}`)
  await ecrireSecret(sb, `stayntouch_identifiants_${site}`, { identifiant, mot_de_passe: motDePasse })
  if (change) await ecrireJetons(sb, site, null)
  return change
    ? { etat: 'jamais_connecte', message: 'Connexion enregistrée. Clique sur « Se connecter » pour la tester.' }
    : { etat: avant?.etat ?? 'jamais_connecte', message: 'Connexion enregistrée, rien n’a changé.' }
}

function nouveauClient(c: Connexion, jetons: Jetons | null, fetcher?: typeof fetch) {
  return new StayNTouch({
    base: c.base,
    hotelUuid: c.hotel_uuid,
    jetons: jetons ?? undefined,
    plafond: 8,
    fetch: fetcher,
    trace: (l) => console.log(`[stayntouch ${c.site_id.slice(0, 8)}] ${l}`),
  })
}

/** UNE connexion par mot de passe. Renvoie l'issue ; en cas de succès, les jetons sont dans `st`. */
async function connecterParMotDePasse(sb: SupabaseClient, c: Connexion, st: StayNTouch): Promise<Issue | null> {
  const i = await lireSecret<Identifiants>(sb, `stayntouch_identifiants_${c.site_id}`)
  if (!i?.identifiant || !i?.mot_de_passe) {
    return { etat: 'erreur', message: 'Identifiants StayNTouch non enregistrés : règle-les dans Dédale.' }
  }
  const r = await st.connecter(i.identifiant, i.mot_de_passe)
  if (r.etat === 'code_requis') return { etat: 'code_requis', message: r.message }
  if (r.etat === 'refuse') return { etat: 'erreur', message: r.message }
  return null
}

/** Jour civil à Paris (AAAA-MM-JJ), si le jour hôtelier est illisible. */
export function jourParis(d = new Date()): string {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(d)
}

export type Lecture = { issue: Issue; chambres: { brut: ChambreBrute; acces: Acces }[]; jour: string }

/**
 * Lit les chambres. Jetons rangés → lecture ; refusés → UNE connexion par mot de passe
 * (si `motDePasseAdmis`) puis nouvelle lecture. Les jetons, qui tournent, sont TOUJOURS
 * rangés à la fin, même en erreur.
 */
export async function lireChambres(
  sb: SupabaseClient,
  c: Connexion,
  o: { motDePasseAdmis: boolean; fetch?: typeof fetch },
): Promise<Lecture | { issue: Issue }> {
  const jetonsAvant = await lireJetons(sb, c.site_id)
  const st = nouveauClient(c, jetonsAvant, o.fetch)
  try {
    let chambres: ChambreBrute[]
    let jour: string
    try {
      if (!jetonsAvant) throw new SessionExpiree()
      jour = await st.jourHotelier().catch((e) => {
        if (e instanceof SessionExpiree) throw e
        return jourParis()
      })
      chambres = await st.chambres()
    } catch (e) {
      if (!(e instanceof SessionExpiree) || !o.motDePasseAdmis) throw e
      const refus = await connecterParMotDePasse(sb, c, st)
      if (refus) return { issue: refus }
      jour = await st.jourHotelier().catch(() => jourParis())
      chambres = await st.chambres()
    }
    return {
      issue: { etat: 'ok', message: `${chambres.length} chambres lues dans StayNTouch.` },
      chambres: chambres.map((brut) => ({ brut, acces: accesChambre(brut, { jour }) })),
      jour,
    }
  } catch (e) {
    if (e instanceof SessionExpiree) {
      return { issue: { etat: 'erreur', message: 'Session StayNTouch expirée : reconnecte StayNTouch dans Dédale.' } }
    }
    return { issue: { etat: 'erreur', message: `Lecture StayNTouch impossible : ${raison(e)}` } }
  } finally {
    const apres = st.jetons
    if (apres && JSON.stringify(apres) !== JSON.stringify(jetonsAvant)) await ecrireJetons(sb, c.site_id, apres)
  }
}

/** Ligne prête pour `stayntouch_poser_etats` : uniquement des champs de STATUT. */
export function ligneEtat(a: Acces, brut: ChambreBrute) {
  return {
    numero: a.numero,
    etat_acces: a.etat,
    accessible: a.accessible,
    menage: a.menage,
    pickup: a.pickup,
    matin: a.matin,
    apres_midi: a.apresMidi,
    late: a.late,
    early: a.early,
    arrivee_heure: brut.arrival_time ?? null,
    depart_heure: brut.departure_time ?? null,
    hors_service_jusqu_au: a.horsServiceJusquAu,
    brut,
  }
}

/** Pose les états lus et met à jour la connexion. Renvoie les numéros non rapprochés. */
export async function poserEtats(sb: SupabaseClient, site: string, lignes: unknown[]): Promise<string[]> {
  const { data, error } = await sb.rpc('stayntouch_poser_etats', {
    p_site: site,
    p_etats: lignes,
    p_pms_le: new Date().toISOString(),
  })
  if (error) throw new Error(`États non enregistrés : ${error.message}`)
  return (data as string[] | null) ?? []
}

/** Geste « Se connecter » : UNE connexion par mot de passe puis une lecture pour prouver l'accès. */
export async function seConnecter(sb: SupabaseClient, c: Connexion, fetcher?: typeof fetch): Promise<Issue> {
  await ecrireJetons(sb, c.site_id, null)
  const r = await lireChambres(sb, { ...c }, { motDePasseAdmis: true, fetch: fetcher })
  const issue = 'chambres' in r
    ? { etat: 'ok' as const, message: `Connecté à StayNTouch : ${r.chambres.length} chambres visibles.` }
    : r.issue
  await majConnexion(sb, c.site_id, {
    ...issue,
    ...(issue.etat === 'ok' ? { derniere_connexion: new Date().toISOString() } : {}),
  })
  return issue
}
