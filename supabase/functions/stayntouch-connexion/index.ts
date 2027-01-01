// Edge Function `stayntouch-connexion` — connexion d'un site Dédale à StayNTouch (état des
// chambres), réglée depuis l'application. Plan sync-stayntouch, étape 4 (migration 199).
//
// Deux gestes, réservés à l'admin, au manager ou au technicien DU SITE (`stayntouch_peut_regler`),
// toujours avec `site_id` :
//   { action: 'enregistrer', site_id, adresse, identifiant, mot_de_passe? }
//        adresse StayNTouch collée (…/staff/h/<hôtel>) + identifiants, rangés dans le coffre.
//        Mot de passe absent = on garde l'ancien. Rien n'est tenté chez StayNTouch.
//   { action: 'connecter', site_id }   UNE tentative, seulement si le site n'est pas connecté
//        (jamais_connecte / erreur), puis une lecture des chambres pour prouver l'accès.
//
// Depuis janvier 2027, le compte exige un code d'application d'authentification. Une session
// ouverte se renouvelle sans code ; si elle tombe, l'état passe à « code_requis » et rien n'est
// retenté. La saisie du code dans Dédale n'existe pas encore (décision du PO à prendre).
//
// Garde-fous : un verrou par site ; un jeton du connecteur Claude est refusé ; identifiants et
// jetons ne quittent jamais le serveur ; la réponse ne contient que l'état et un message.
//
// Déploiement : `npx supabase functions deploy stayntouch-connexion --project-ref ybxuojtyevldrbieaykh`
// (verify_jwt = true, versionné dans supabase/config.toml).

import { createClient } from 'jsr:@supabase/supabase-js@2'
import { jetonDeConnecteur, REFUS_CONNECTEUR } from '../_shared/connecteur.ts'
import { CORS_HEADERS as CORS, json } from '../_shared/http.ts'
import {
  clientServeur,
  enregistrer,
  ErreurSaisie,
  lireConnexion,
  prendreVerrou,
  raison,
  rendreVerrou,
  seConnecter,
} from '../_shared/stayntouch/serveur.ts'
import type { Database } from '../_shared/database.types.ts'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const texte = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : '')

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405)

  const auth = req.headers.get('Authorization') ?? ''
  const jeton = auth.replace(/^Bearer\s+/i, '')
  if (!jeton) return json({ error: 'Connexion à Dédale requise.' }, 401)
  if (jetonDeConnecteur(jeton)) return json({ error: REFUS_CONNECTEUR }, 403)

  let corps: Record<string, unknown>
  try {
    corps = await req.json()
  } catch {
    return json({ error: 'Corps de requête JSON attendu.' }, 400)
  }
  const action = corps.action
  if (action !== 'enregistrer' && action !== 'connecter') return json({ error: 'Action inconnue.' }, 400)
  const site = texte(corps.site_id, 36)
  if (!UUID_RE.test(site)) return json({ error: 'Site manquant.' }, 400)

  // Droit : la base décide (rôle + site), avec le jeton de la personne.
  const url = Deno.env.get('SUPABASE_URL') ?? ''
  const anon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const personne = createClient<Database>(url, anon, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false },
  })
  const { data: moi } = await personne.auth.getUser(jeton)
  if (!moi?.user) return json({ error: 'Connexion à Dédale requise.' }, 401)
  const { data: peut, error: refus } = await personne.rpc('stayntouch_peut_regler', { p_site: site })
  if (refus) return json({ error: 'Connexion à Dédale requise.' }, 401)
  if (peut !== true) return json({ error: 'Réservé aux administrateurs, managers et techniciens du site.' }, 403)

  const sb = clientServeur()
  if (action === 'enregistrer') {
    try {
      const mdp = typeof corps.mot_de_passe === 'string' && corps.mot_de_passe !== ''
        ? texte(corps.mot_de_passe, 200)
        : null
      return json(
        await enregistrer(sb, site, moi.user.id, {
          adresse: texte(corps.adresse, 300),
          identifiant: texte(corps.identifiant, 200),
          motDePasse: mdp,
        }),
      )
    } catch (e) {
      if (e instanceof ErreurSaisie) return json({ error: e.message }, 400)
      console.error('[stayntouch-connexion]', raison(e))
      return json({ error: 'Erreur du serveur pendant l’enregistrement.' }, 500)
    }
  }

  const c = await lireConnexion(sb, site)
  if (!c) return json({ error: 'Aucune connexion StayNTouch n’est réglée pour ce site.' }, 409)
  if (c.etat === 'ok') return json({ error: 'Ce site est déjà connecté à StayNTouch.' }, 409)
  if (c.etat === 'pause') return json({ error: 'La lecture StayNTouch de ce site est en pause.' }, 409)
  if (!(await prendreVerrou(sb, site, 60))) {
    return json({ error: 'Une lecture StayNTouch est déjà en cours. Patiente une minute.' }, 409)
  }
  try {
    return json(await seConnecter(sb, c))
  } catch (e) {
    console.error('[stayntouch-connexion]', raison(e))
    return json({ error: 'Erreur du serveur pendant la connexion à StayNTouch.' }, 500)
  } finally {
    await rendreVerrou(sb, site)
  }
})
