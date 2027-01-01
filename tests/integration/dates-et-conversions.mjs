// =============================================================================
// Intégration — dates au jour de Paris et conversions Travaux ↔ Événement (201),
// validité d'un contrat à la date prévue (202)
// =============================================================================
// Lancé par `npm run base:tester` (après `npm run base:monter`).
// Cible : `tests/securite/cible.mjs`, qui refuse tout ce qui n'est pas local.
// Le compte managerA joue les RPC avec la clé publique (RLS réelle) ; la clé de
// service prépare le terrain et constate.
// =============================================================================
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { ANON, API, SERVICE } from '../securite/cible.mjs'

const SEMIS = JSON.parse(
  readFileSync(new URL('../securite/seed-data.json', import.meta.url), 'utf8'),
)
/** Mot de passe des comptes de test LOCAUX — celui de tests/securite/semis.mjs. */
const MDP_LOCAL = 'MartinTest!2026#aB'
const sansSession = { auth: { persistSession: false, autoRefreshToken: false } }
const service = createClient(API, SERVICE, sansSession)
const jourParis = () =>
  new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format()

let ecarts = 0
function verifier(nom, obtenu, attendu) {
  const ok = JSON.stringify(obtenu) === JSON.stringify(attendu)
  if (!ok) ecarts++
  console.log(
    `  ${ok ? '✓' : '✗'} ${nom}${ok ? '' : ` : attendu ${JSON.stringify(attendu)}, obtenu ${JSON.stringify(obtenu)}`}`,
  )
}
async function ok(requete) {
  const { data, error } = await requete
  if (error) throw new Error(error.message)
  return data
}

/** 202 : un contrat se juge à la date prévue de l'OT, pas à la date de saisie. */
async function contrats(manager, { site_id, created_by }) {
  const creer = (table, valeurs) =>
    ok(service.from(table).insert(valeurs).select('id').single())
  const [modele] = await ok(
    service
      .from('gammes')
      .select('categorie_id, periodicite_id')
      .eq('site_id', site_id)
      .eq('nom', 'Gamme périodique Martin'),
  )
  const presta = await creer('prestataires', {
    libelle: 'Prestataire 202',
  })
  const gamme = await creer('gammes', {
    ...modele,
    site_id,
    created_by,
    nom: 'Gamme 202',
    nature: 'maintenance_preventive',
    prestataire_id: presta.id,
    est_active: false,
  })
  const garde = async (date) =>
    (await ok(
      manager.rpc('resolve_prestataire_effectif', {
        p_gamme_id: gamme.id,
        p_prestataire_demande: presta.id,
        p_date_prevue: date,
      }),
    )) === presta.id
  const contrat = (valeurs) =>
    creer('contrats', {
      prestataire_id: presta.id,
      site_id,
      type_contrat_id: 1,
      ...valeurs,
    })

  const parent = await contrat({
    reference: '202-A',
    date_debut: '2026-01-01',
    date_fin: '2026-12-31',
  })
  const avenant = await contrat({
    reference: '202-B',
    date_debut: '2027-01-04',
    date_fin: '2027-12-31',
    contrat_parent_id: parent.id,
  })
  const jours = ['2026-12-28', '2027-01-02', '2027-01-04']
  const avenantAnticipe = async (nom) =>
    verifier(
      `avenant anticipé, ${nom} : parent valable jusqu'à sa fin, puis avenant`,
      [await garde(jours[0]), await garde(jours[1]), await garde(jours[2])],
      [true, false, true],
    )
  await avenantAnticipe('sans gamme liée')
  await ok(
    service.from('contrats_gammes').insert([
      { contrat_id: parent.id, gamme_id: gamme.id },
      { contrat_id: avenant.id, gamme_id: gamme.id },
    ]),
  )
  await avenantAnticipe('gamme liée')

  await ok(
    service
      .from('contrats')
      .update({ date_resiliation: '2027-06-30' })
      .eq('id', avenant.id),
  )
  verifier(
    'résiliation future : valable la veille, plus le jour même',
    [await garde('2027-06-29'), await garde('2027-06-30')],
    [true, false],
  )
  verifier(
    'contrat remplacé : plus valable une fois l’avenant commencé',
    await garde('2027-07-05'),
    false,
  )
  await ok(service.from('gammes').delete().eq('id', gamme.id))
}

async function main() {
  const manager = createClient(API, ANON, sansSession)
  await ok(
    manager.auth.signInWithPassword({
      email: 'managera@martin.test',
      password: MDP_LOCAL,
    }),
  )
  const auteur = SEMIS.users.managerA
  const base = { site_id: SEMIS.sites.A, created_by: auteur }

  // Événement clos à cheval sur deux années → Travaux → Événement : rien ne se perd.
  const evenement = await ok(
    service
      .from('evenements')
      .insert({
        ...base,
        titre: 'Conversion 201',
        statut_evenement_id: 4,
        verrouille: true,
        date_evenement: '2025-12-30',
        date_cloture: '2026-01-02',
        compte_rendu: 'Fait',
        cloture_by: auteur,
      })
      .select('id')
      .single(),
  )
  const idTravaux = await ok(
    manager.rpc('convertir_evenement_en_travaux', {
      p_evenement_id: evenement.id,
    }),
  )
  verifier(
    'événement → travaux : dates et clôture conservées',
    await ok(
      service
        .from('interventions_travaux')
        .select('date_demande, date_fin, compte_rendu, cloture_by')
        .eq('id', idTravaux)
        .single(),
    ),
    {
      date_demande: '2025-12-30',
      date_fin: '2026-01-02',
      compte_rendu: 'Fait',
      cloture_by: auteur,
    },
  )
  const lireEvenement = (id) =>
    ok(
      service
        .from('evenements')
        .select('date_evenement, date_cloture, compte_rendu, cloture_by')
        .eq('id', id)
        .single(),
    )
  const idRetour = await ok(
    manager.rpc('convertir_travaux_en_evenement', { p_travaux_id: idTravaux }),
  )
  verifier(
    'travaux → événement : dates et clôture conservées',
    await lireEvenement(idRetour),
    {
      date_evenement: '2025-12-30',
      date_cloture: '2026-01-02',
      compte_rendu: 'Fait',
      cloture_by: auteur,
    },
  )

  // Travaux : non clos, puis fin antérieure à la demande (refusée par les événements).
  const crees = [idRetour]
  for (const [nom, date_fin, cloture] of [
    ['travaux ouvert : pas de clôture inventée', null, null],
    ['fin avant la demande : ramenée à la demande', '2026-01-01', '2026-01-05'],
  ]) {
    const travaux = await ok(
      service
        .from('interventions_travaux')
        .insert({
          ...base,
          titre: 'Conversion 201 bis',
          date_demande: '2026-01-05',
          date_fin,
        })
        .select('id')
        .single(),
    )
    const id = await ok(
      manager.rpc('convertir_travaux_en_evenement', {
        p_travaux_id: travaux.id,
      }),
    )
    crees.push(id)
    const e = await lireEvenement(id)
    verifier(nom, [e.date_evenement, e.date_cloture], ['2026-01-05', cloture])
  }

  // Valeur par défaut et clôture d'une DI : jour de Paris.
  const di = await ok(
    service
      .from('demandes_intervention')
      .insert({ ...base, constat: 'Dates 201' })
      .select('id, date_constat')
      .single(),
  )
  verifier(
    'DI : constat par défaut au jour de Paris',
    di.date_constat,
    jourParis(),
  )
  const close = await ok(
    manager
      .from('demandes_intervention')
      .update({ statut_di_id: 3 })
      .eq('id', di.id)
      .select('date_resolution')
      .single(),
  )
  verifier('DI : clôture au jour de Paris', close.date_resolution, jourParis())

  await contrats(manager, base)

  await ok(service.from('evenements').delete().in('id', crees))
  await ok(service.from('demandes_intervention').delete().eq('id', di.id))
  console.log(`=== ${ecarts} écart(s) ===`)
  if (ecarts) process.exitCode = 3
}

main().catch((e) => {
  console.error(`ÉCHEC D’EXÉCUTION : ${e.message}`)
  process.exit(1)
})
