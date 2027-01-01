import { describe, expect, it } from 'vitest'
import { axeFrise } from './frise-axe'

const axe = (lundi: Date) => axeFrise(lundi, 1000, lundi.getTime())

// L'axe montre 2 mois de passé et 4 d'avenir : son milieu tombe un mois après
// le centre. Le filigrane y est dessiné, il doit dire l'année qu'on y lit.
describe('axeFrise — passage d’année', () => {
  it.each([
    { lundi: new Date(2026, 10, 2), annee: '2026' }, // milieu : début décembre
    { lundi: new Date(2026, 11, 28), annee: '2027' }, // milieu : fin janvier
    { lundi: new Date(2027, 0, 4), annee: '2027' },
    { lundi: new Date(2029, 11, 31), annee: '2030' },
  ])('filigrane de la semaine du $lundi : $annee', ({ lundi, annee }) => {
    expect(axe(lundi).filigrane).toBe(annee)
  })

  it('seul le repère de janvier porte l’année', () => {
    expect(axe(new Date(2026, 11, 28)).mois.map((m) => m.label)).toEqual([
      'nov.',
      'déc.',
      'janv. 2027',
      'févr.',
      'mars',
      'avr.',
    ])
  })
})
