import type { ComponentType } from 'react'

/** Icône lucide OU composant SVG maison (ex. `PdfFileIcon`) recevant `className`. */
type IconeComposant = ComponentType<{
  className?: string
  strokeWidth?: number
}>

/**
 * Densité de la vignette : celle de la `ListRow` porteuse. Omis = `md`, le carré
 * des listes (64 px sur téléphone, 80 au-dessus de `sm`). `lg` = carré FIXE de
 * 80 px à toutes les tailles (en-tête de fiche, `DetailHeaderCard`).
 */
type DensiteVignette = 'xs' | 'sm' | 'md' | 'lg'

/**
 * Épaisseur des traits de l'icône d'une vignette : plus fine que le défaut lucide
 * (2), trop grossier aux grandes tailles (demande PO, 07/12/2026). Valeur UNIQUE.
 */
export const EPAISSEUR_ICONE_MEDIA = 1.25

/**
 * Taille de l'icône d'une vignette de ligne : valeur UNIQUE, lue par
 * `IconeVignette`, `RowMediaIcon` et les vignettes spéciales (ex. `MediaChambre`,
 * icône aux couleurs StayNTouch). Elle suit la densité, pour rester dans le carré
 * de la ligne (`MEDIA_HEIGHT` de `ListRow`) : 64 px dans 80 (défaut, 48 dans le
 * carré de 64 du téléphone), 40 dans 56 (`sm`), 32 dans 44 (`xs`), 64 fixe en
 * `lg`. Relevée le 07/12/2026 (demande PO, avant 40 / 20 px).
 */
export const tailleIconeMedia = (size?: DensiteVignette): string =>
  size === 'xs'
    ? 'size-8'
    : size === 'sm'
      ? 'size-10'
      : size === 'lg'
        ? 'size-16'
        : 'size-12 sm:size-16'

/**
 * L'ICÔNE seule d'une vignette, à la taille et à l'épaisseur communes. À passer
 * en `fallback` de `MiniatureThumb` (entité qui PEUT avoir une image : catégorie,
 * gamme, OT, équipement, lieu…) : sans image, toutes les cartes montrent la même
 * icône, de la même taille. Pour une entité qui n'a JAMAIS d'image, monter
 * `RowMediaIcon` (qui ajoute le fond du carré).
 */
export function IconeVignette({
  icon: Icon,
  size,
}: {
  icon: IconeComposant
  size?: DensiteVignette
}) {
  return (
    <Icon
      className={tailleIconeMedia(size)}
      strokeWidth={EPAISSEUR_ICONE_MEDIA}
    />
  )
}

/**
 * Zone média CARRÉE d'une `ListRow` pour une entité SANS image (sites,
 * prestataires, utilisateurs, contrats…) : `IconeVignette` centrée sur fond
 * atténué, remplissant le carré pleine hauteur. Même rendu que le repli de
 * `MiniatureThumb` (pages illustrées : Équipements, Localisation…) → listes
 * alignées et homogènes dans toute l'app. À passer au prop `media` de `ListRow`.
 */
export function RowMediaIcon({
  icon,
  size,
}: {
  icon: IconeComposant
  size?: DensiteVignette
}) {
  return (
    <span className="flex size-full items-center justify-center bg-muted text-muted-foreground">
      <IconeVignette icon={icon} size={size} />
    </span>
  )
}
