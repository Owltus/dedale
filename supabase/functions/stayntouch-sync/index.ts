// Edge Function `stayntouch-sync` — lecture de l'état des chambres StayNTouch → Dédale
// (plan sync-stayntouch, étapes 4-5 ; migration 199).
//
// Appelée par la tâche planifiée (migration 200), jamais par l'application : l'appel doit
// porter l'en-tête `x-stayntouch-cle` égal au secret `stayntouch_cle_tache` du coffre, et
// `site_id` : un appel = un site.
//
// Modes :
//   { mode: 'photo' }    LECTURE SEULE : lit les chambres et renvoie l'état calculé, sans rien
//                        écrire en base (contrôle croisé avec l'écran StayNTouch).
//   { mode: 'passage' }  lit les chambres et REMPLACE l'état du site dans `chambres_etat`.
//                        N'écrit que dans Dédale : StayNTouch n'est jamais modifié.
//
// Garde-fous : un verrou (un seul passage à la fois) ; on ne contacte pas StayNTouch si l'état
// n'est pas « ok » ; jeton de renouvellement refusé → UNE connexion par mot de passe, puis
// « erreur » (la tâche cesse alors d'appeler ce site) ; plafond de requêtes ; jetons rangés
// après chaque passage (ils tournent).
//
// Déploiement : `npx supabase functions deploy stayntouch-sync --no-verify-jwt --project-ref ybxuojtyevldrbieaykh`
// (`--no-verify-jwt` : l'appel vient de la base, avec la clé de la tâche, pas d'un jeton de personne).

import {
  clientServeur,
  ligneEtat,
  lireChambres,
  lireCleTache,
  lireConnexion,
  majConnexion,
  poserEtats,
  prendreVerrou,
  raison,
  rendreVerrou,
} from '../_shared/stayntouch/serveur.ts'
import { texteBadge } from '../_shared/stayntouch/acces.ts'

const json = (corps: unknown, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } })

/** Comparaison à durée constante (la clé ne se devine pas caractère par caractère). */
function egal(a: string, b: string) {
  const x = new TextEncoder().encode(a)
  const y = new TextEncoder().encode(b)
  if (x.length !== y.length) return false
  let d = 0
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]
  return d === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405)
  const sb = clientServeur()

  const cle = await lireCleTache(sb)
  const recue = req.headers.get('x-stayntouch-cle') ?? ''
  if (!cle || !recue || !egal(recue, cle)) return json({ error: 'Refusé.' }, 401)

  let corps: { mode?: unknown; site_id?: unknown }
  try {
    corps = await req.json()
  } catch {
    return json({ error: 'Corps de requête JSON attendu.' }, 400)
  }
  if (corps.mode !== 'photo' && corps.mode !== 'passage') return json({ error: 'Mode inconnu.' }, 400)

  const site = typeof corps.site_id === 'string' ? corps.site_id : ''
  const c = /^[0-9a-f-]{36}$/i.test(site) ? await lireConnexion(sb, site) : null
  if (!c) return json({ error: 'Site sans connexion StayNTouch.' }, 400)

  if (!(await prendreVerrou(sb, site, 60))) return json({ sortie: 'deja_en_cours' })
  try {
    if (c.etat !== 'ok') return json({ sortie: 'non_connecte', etat: c.etat })

    const r = await lireChambres(sb, c, { motDePasseAdmis: true })
    if (!('chambres' in r)) {
      await majConnexion(sb, site, r.issue)
      return json({ sortie: 'connexion', ...r.issue })
    }

    if (corps.mode === 'photo') {
      return json({
        sortie: 'photo',
        jour: r.jour,
        chambres: r.chambres.map(({ acces }) => ({
          numero: acces.numero,
          etat: acces.etat,
          accessible: acces.accessible,
          badge: texteBadge(acces),
          menage: acces.menage,
          pickup: acces.pickup,
        })),
      })
    }

    const orphelins = await poserEtats(sb, site, r.chambres.map(({ acces, brut }) => ligneEtat(acces, brut)))
    const message = `${r.chambres.length} chambres à jour` +
      (orphelins.length ? ` ; sans lieu Dédale : ${orphelins.join(', ')}.` : '.')
    await majConnexion(sb, site, { etat: 'ok', message })
    return json({ sortie: 'passage', chambres: r.chambres.length, orphelins })
  } catch (e) {
    console.error('[stayntouch-sync]', raison(e))
    return json({ sortie: 'erreur', message: raison(e) }, 500)
  } finally {
    await rendreVerrou(sb, site)
  }
})
