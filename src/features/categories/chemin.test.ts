import { describe, expect, it } from 'vitest'
import { cheminCategorie } from './chemin'

const cats = [
  { id: 'R', parent_id: null, nom: 'Électricité' },
  { id: 'S', parent_id: 'R', nom: 'Éclairage' },
  { id: 'X', parent_id: null, nom: 'Sécurité' },
]

describe('cheminCategorie', () => {
  it('une sous-catégorie donne la racine puis elle-même', () => {
    expect(cheminCategorie(cats, 'S').map((c) => c.nom)).toEqual([
      'Électricité',
      'Éclairage',
    ])
  })

  it('une racine donne seulement elle-même', () => {
    expect(cheminCategorie(cats, 'X').map((c) => c.nom)).toEqual(['Sécurité'])
  })

  it('une catégorie inconnue donne un chemin vide', () => {
    expect(cheminCategorie(cats, 'INCONNUE')).toEqual([])
  })
})
