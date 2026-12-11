import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { StatutColonne } from './statut-colonne'

/**
 * `StatutColonne` : colonne de bureau à largeur FIXE (alignement d'une carte à
 * l'autre), et variante `dense` du tableau de bord.
 */
describe('StatutColonne', () => {
  const statut = { label: 'En cours', tone: 'info' as const }

  it('bureau : largeur fixe, date sous le badge', () => {
    const { container } = render(
      <StatutColonne statut={statut} meta="12/12/2026 (50)" />,
    )
    expect((container.firstElementChild as HTMLElement).className).toContain(
      'w-36',
    )
    expect(screen.getByText('12/12/2026 (50)')).toBeInTheDocument()
  })

  it('dense : colonne plus étroite', () => {
    const { container } = render(
      <StatutColonne statut={statut} meta="12/12" dense />,
    )
    expect((container.firstElementChild as HTMLElement).className).toContain(
      'w-28',
    )
  })
})
