import type { ComponentType } from 'react'

/**
 * Taille de l'icône d'une vignette de ligne : valeur UNIQUE, lue aussi par les
 * vignettes spéciales (ex. `MediaChambre`, icône aux couleurs StayNTouch) et
 * les cartes OT. Elle suit la densité, pour rester dans le carré de la ligne
 * (`MEDIA_HEIGHT` de `ListRow`) : 64 px dans 80 (défaut), 40 dans 56 (`sm`),
 * 32 dans 44 (`xs`). Relevée le 07/12/2026 (demande PO, avant 40 / 20 px).
 */
/**
 * Épaisseur des traits de l'icône d'une vignette : plus fine que le défaut lucide
 * (2), trop grossier aux grandes tailles (demande PO, 07/12/2026). Valeur UNIQUE.
 */
export const EPAISSEUR_ICONE_MEDIA = 1.25

export const tailleIconeMedia = (size?: 'xs' | 'sm' | 'md' | 'lg'): string =>
  size === 'xs' ? 'size-8' : size === 'sm' ? 'size-10' : 'size-16'

/**
 * Zone média CARRÉE d'une `ListRow` pour une entité SANS image (sites,
 * prestataires, utilisateurs, contrats…) : icône centrée sur fond atténué,
 * remplissant le carré pleine hauteur. Même rendu que le repli de
 * `MiniatureThumb` (pages illustrées : Équipements, Localisation…) → listes
 * alignées et homogènes dans toute l'app. À passer au prop `media` de `ListRow`.
 *
 * Source UNIQUE de la taille/forme de cette zone : un ajustement ici se répercute
 * partout où des lignes « icône seule » sont affichées.
 */
export function RowMediaIcon({
  icon: Icon,
  size,
}: {
  /** Icône lucide OU composant SVG maison (ex. `PdfFileIcon`) recevant `className`. */
  icon: ComponentType<{ className?: string; strokeWidth?: number }>
  /**
   * Densité de la `ListRow` porteuse — l'icône suit pour rester proportionnée
   * dans le carré média (`h-11` en `xs`). Omis = comportement historique
   * (`size-10`), inchangé pour tous les appelants existants.
   */
  size?: 'xs' | 'sm' | 'md' | 'lg'
}) {
  return (
    <span className="flex size-full items-center justify-center bg-muted text-muted-foreground">
      <Icon
        className={tailleIconeMedia(size)}
        strokeWidth={EPAISSEUR_ICONE_MEDIA}
      />
    </span>
  )
}
