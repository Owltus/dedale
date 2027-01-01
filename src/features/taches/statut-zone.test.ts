import { describe, expect, it } from 'vitest'
import {
  LIBELLES_STATUT_ZONE,
  STATUTS_ZONE,
  toneStatutZone,
} from './statut-zone'
import {
  emptyTache,
  MAX_TACHES,
  tacheSchema,
  tachesInlineSchema,
} from './tache-schema'

describe('statut d’une zone', () => {
  it('chaque statut a un libellé et la tonalité de son sens', () => {
    expect(
      STATUTS_ZONE.map((s) => [LIBELLES_STATUT_ZONE[s], toneStatutZone(s)]),
    ).toEqual([
      ['En attente', 'neutral'],
      ['En cours', 'info'],
      ['Réalisé', 'success'],
      ['Non réalisé', 'destructive'],
      ['Non applicable', 'neutral'],
    ])
  })
})

describe('schéma d’une tâche', () => {
  it('une tâche vide est refusée pour son seul libellé', () => {
    const r = tacheSchema.safeParse(emptyTache())
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(['libelle'])
    expect(
      tacheSchema.safeParse({ ...emptyTache(), libelle: 'Repeindre' }).success,
    ).toBe(true)
  })

  it('la saisie en ligne s’arrête au nombre maximum de tâches', () => {
    const lignes = (n: number) =>
      Array.from({ length: n }, () => ({
        libelle: 'Repeindre',
        local_id: '',
        equipement_id: '',
      }))
    expect(tachesInlineSchema.safeParse(lignes(MAX_TACHES)).success).toBe(true)
    expect(tachesInlineSchema.safeParse(lignes(MAX_TACHES + 1)).success).toBe(
      false,
    )
  })
})
