import { assertEquals } from 'jsr:@std/assert@1'
import { correspond, synthesePar } from './synthese.ts'

const local = (id: string, nom: string, niveau = 'N1', batiment = 'B1') => ({
  id,
  nom,
  niveau: { id: niveau, nom: `Niveau ${niveau}`, batiment: { id: batiment, nom: `Bâtiment ${batiment}` } },
})

Deno.test('synthese : compte par flotte, locaux vides listés, totaux par niveau et bâtiment', () => {
  const res = synthesePar(
    [local('L1', 'Hall'), local('L2', 'Chambre 1'), local('L3', 'Couloir', 'N2')],
    [
      { local_id: 'L1', flotte: 'Spot' },
      { local_id: 'L1', flotte: 'Spot' },
      { local_id: 'L1', flotte: 'Ruban' },
      { local_id: 'L3', flotte: 'Extincteur' },
    ],
  )
  assertEquals(res, [{
    nom: 'Bâtiment B1',
    locaux: 3,
    equipements: 4,
    sans_equipement: 1,
    flottes: [{ flotte: 'Spot', nb: 2 }, { flotte: 'Extincteur', nb: 1 }, { flotte: 'Ruban', nb: 1 }],
    niveaux: [
      {
        nom: 'Niveau N1',
        locaux: 2,
        equipements: 3,
        sans_equipement: 1,
        flottes: [{ flotte: 'Spot', nb: 2 }, { flotte: 'Ruban', nb: 1 }],
        sans_equipement_noms: ['Chambre 1'],
      },
      {
        nom: 'Niveau N2',
        locaux: 1,
        equipements: 1,
        sans_equipement: 0,
        flottes: [{ flotte: 'Extincteur', nb: 1 }],
        sans_equipement_noms: [],
      },
    ],
  }])
})

Deno.test('synthese : un équipement sans local est ignoré', () => {
  const res = synthesePar([local('L1', 'Salle')], [{ local_id: null, flotte: 'Spot' }])
  assertEquals(res[0]?.equipements, 0)
  assertEquals(res[0]?.sans_equipement, 1)
})

Deno.test('correspond : fragment sans accents ni casse, filtre absent = tout', () => {
  assertEquals(correspond('Bâtiment Été', 'ete'), true)
  assertEquals(correspond('Bâtiment Été', 'RDC'), false)
  assertEquals(correspond('Bâtiment Été', undefined), true)
  assertEquals(correspond('Bâtiment Été', '  '), true)
})
