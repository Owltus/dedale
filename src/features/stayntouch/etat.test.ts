import { describe, expect, it } from 'vitest'
import { estPerime, moitiesBadge, numerosChambres, tonMot } from './etat'

describe('état des chambres (affichage)', () => {
  it('numerosChambres : seules les chambres « Chambre NNN » exactes, sans doublon', () => {
    expect(numerosChambres('Chambre 214, Hall, Chambre 109')).toEqual([
      '214',
      '109',
    ])
    expect(numerosChambres('Chambre 214, Chambre 214')).toEqual(['214'])
    expect(numerosChambres('Chambre 12, Salle Chambre 300')).toEqual([])
    expect(numerosChambres(null)).toEqual([])
  })

  it('moitiesBadge : LATE sur le matin, EARLY sur l’après-midi, un seul mot si identiques', () => {
    expect(
      moitiesBadge({ matin: 'IN', apres_midi: 'INC', late: true, early: true }),
    ).toEqual({ matin: 'LATE IN', apresMidi: 'EARLY INC', unique: false })
    expect(
      moitiesBadge({
        matin: 'DISPO',
        apres_midi: 'DISPO',
        late: false,
        early: false,
      }),
    ).toEqual({ matin: 'DISPO', apresMidi: 'DISPO', unique: true })
    // LATE ne s'applique qu'à un client encore là le matin.
    expect(
      moitiesBadge({
        matin: 'OUT',
        apres_midi: 'DISPO',
        late: true,
        early: false,
      }).matin,
    ).toBe('OUT')
  })

  it('état périmé au-delà de 15 min', () => {
    const t = new Date('2030-01-15T12:00:00Z')
    expect(estPerime('2030-01-15T11:50:00Z', t)).toBe(false)
    expect(estPerime('2030-01-15T11:40:00Z', t)).toBe(true)
  })

  it('couleurs de l’extension : IN rouge, INC orange, DISPO/OUT vert, RECOUCHE bleu', () => {
    expect(tonMot('IN')).toBe('destructive')
    expect(tonMot('INC')).toBe('orange')
    expect(tonMot('DISPO')).toBe('success')
    expect(tonMot('OUT')).toBe('success')
    expect(tonMot('RECOUCHE')).toBe('info')
    expect(tonMot('DAY-USE')).toBe('yellow')
    expect(tonMot('?')).toBe('neutral')
  })
})
