import { describe, expect, it } from 'vitest'
import {
  compterFlottes,
  libelleFlottes,
  locauxVides,
  parNiveau,
  resumerLocaux,
  totauxSynthese,
  type EquipementSynthese,
  type LocalSynthese,
} from './synthese'

const local = (id: string, nom: string, niveau = 'N1'): LocalSynthese => ({
  id,
  nom,
  niveauId: niveau,
  niveauNom: `Niveau ${niveau}`,
  batimentId: 'B1',
  batimentNom: 'Bâtiment A',
})

const eq = (localId: string | null, flotte: string): EquipementSynthese => ({
  localId,
  flotte,
})

describe('compterFlottes', () => {
  it('compte par flotte, le plus nombreux d’abord', () => {
    expect(
      compterFlottes(['Spot', 'Ruban', 'Spot', 'Spot', 'Ruban', 'Extincteur']),
    ).toEqual([
      { flotte: 'Spot', nb: 3 },
      { flotte: 'Ruban', nb: 2 },
      { flotte: 'Extincteur', nb: 1 },
    ])
  })

  it('à égalité, classe par nom', () => {
    expect(compterFlottes(['Zèbre', 'Alpha']).map((f) => f.flotte)).toEqual([
      'Alpha',
      'Zèbre',
    ])
  })
})

describe('resumerLocaux', () => {
  it('compte les équipements de chaque local, sans mélanger les locaux', () => {
    const res = resumerLocaux(
      [local('L1', 'Chambre 1'), local('L2', 'Chambre 2')],
      [eq('L1', 'Spot'), eq('L1', 'Spot'), eq('L2', 'Ruban')],
    )
    expect(res.map((r) => [r.local.nom, r.total])).toEqual([
      ['Chambre 1', 2],
      ['Chambre 2', 1],
    ])
    expect(res[0]?.flottes).toEqual([{ flotte: 'Spot', nb: 2 }])
  })

  it('un local sans équipement a un total de zéro', () => {
    const res = resumerLocaux([local('L1', 'Couloir')], [])
    expect(res[0]).toEqual({
      local: local('L1', 'Couloir'),
      total: 0,
      flottes: [],
    })
  })

  it('ignore un équipement sans local et un local inconnu', () => {
    const res = resumerLocaux(
      [local('L1', 'Salle')],
      [eq(null, 'Spot'), eq('AUTRE', 'Spot')],
    )
    expect(res[0]?.total).toBe(0)
  })
})

describe('locauxVides', () => {
  it('ne garde que les locaux sans équipement', () => {
    const res = resumerLocaux(
      [local('L1', 'A'), local('L2', 'B')],
      [eq('L2', 'Spot')],
    )
    expect(locauxVides(res).map((r) => r.local.nom)).toEqual(['A'])
  })
})

describe('totauxSynthese', () => {
  it('additionne locaux, équipements, vides et flottes', () => {
    const res = resumerLocaux(
      [local('L1', 'A'), local('L2', 'B'), local('L3', 'C')],
      [eq('L1', 'Spot'), eq('L1', 'Ruban'), eq('L3', 'Spot')],
    )
    expect(totauxSynthese(res)).toEqual({
      locaux: 3,
      equipements: 3,
      sansEquipement: 1,
      flottes: [
        { flotte: 'Spot', nb: 2 },
        { flotte: 'Ruban', nb: 1 },
      ],
    })
  })
})

describe('parNiveau', () => {
  it('regroupe les locaux par niveau, dans l’ordre de première apparition', () => {
    const res = resumerLocaux(
      [local('L1', 'A', 'N2'), local('L2', 'B', 'N1'), local('L3', 'C', 'N2')],
      [],
    )
    expect(parNiveau(res).map((g) => [g.niveauId, g.resumes.length])).toEqual([
      ['N2', 2],
      ['N1', 1],
    ])
  })
})

describe('libelleFlottes', () => {
  it('écrit le contenu, ou « aucun équipement »', () => {
    expect(
      libelleFlottes([
        { flotte: 'Spot', nb: 3 },
        { flotte: 'Extincteur', nb: 1 },
      ]),
    ).toBe('3 Spot · 1 Extincteur')
    expect(libelleFlottes([])).toBe('aucun équipement')
  })
})

describe('lieuxDepuisArbre', () => {
  it('rattache chaque local à son niveau et à son bâtiment', async () => {
    const { lieuxDepuisArbre } = await import('./synthese')
    const lieux = lieuxDepuisArbre({
      batiments: [{ id: 'B1', nom: 'Bâtiment A' }],
      niveaux: [{ id: 'N1', nom: 'RDC', batiment_id: 'B1' }],
      locaux: [
        { id: 'L1', nom: 'Hall', niveau_id: 'N1' },
        { id: 'L2', nom: 'Orphelin', niveau_id: 'INCONNU' },
      ],
    })
    expect(lieux).toEqual([
      {
        id: 'L1',
        nom: 'Hall',
        niveauId: 'N1',
        niveauNom: 'RDC',
        batimentId: 'B1',
        batimentNom: 'Bâtiment A',
      },
    ])
  })
})
