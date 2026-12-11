import { useId } from 'react'
import type { ReactNode } from 'react'
import {
  RowContextMenuContent,
  type RowAction,
} from '@/components/common/row-actions'
import { ContextMenu, ContextMenuTrigger } from '@/components/ui/context-menu'
import type { StatusTone } from '@/components/common/status-badge'
import { cn } from '@/lib/utils'

export interface ListRowProps {
  /** Icône de tête (ex. `<Folder className="size-5" />`). Optionnelle. */
  icon?: ReactNode
  /**
   * Vignette de tête COLLÉE au bord gauche, CARRÉE, pleine hauteur (sans marge ni
   * padding de son côté). Active une card à HAUTEUR FIXE (indépendante du
   * contenu). Prime sur `icon`.
   */
  media?: ReactNode
  /** Titre principal (tronqué). Sert de nom accessible à la ligne cliquable. */
  title: ReactNode
  /** Sous-titre atténué sous le titre (tronqué). */
  subtitle?: ReactNode
  /** Badges alignés à droite (masqués sous `sm` pour le mobile-first). */
  badges?: ReactNode
  /** Métadonnée textuelle alignée à droite (masquée sous `sm`). */
  meta?: ReactNode
  /**
   * `meta` ÉTIRÉE (bureau) : elle prend toute la largeur laissée par le titre
   * et le sous-titre, qui ne gardent que la place de leur texte. OPT-IN — pour
   * un contenu graphique (ex. barre d'un budget), jamais pour du texte.
   */
  metaEtiree?: boolean
  /**
   * Repli MOBILE de l'information clé (portée Commun/Site, type/seuils…) : affichée
   * SOUS le titre et UNIQUEMENT sous `sm`, là où `badges`/`meta` (colonne de droite)
   * sont masqués — pour ne pas perdre l'info discriminante sur petit écran. OPT-IN :
   * sans ce prop, le rendu mobile est inchangé. Variante média (hauteur fixe selon
   * `size`) : REMPLACE le sous-titre sous `sm`. Variante standard : s'AJOUTE sous le sous-titre.
   */
  mobileMeta?: ReactNode
  /**
   * Contenu (typiquement le STATUT) maintenu VISIBLE sous `sm`, dans la colonne de
   * droite, là où `badges`/`meta` sont masqués. OPT-IN — pour les cartes dont le
   * statut est l'info clé à ne pas perdre sur petit écran. Sur téléphone, les cartes
   * à statut n'en mettent plus (couleur seule, décision PO du 11/12/2026) ; JAMAIS
   * la colonne de bureau à largeur fixe (elle laissait ~70 px au titre).
   */
  mobileBadge?: ReactNode
  /**
   * 3e LIGNE, sous le sous-titre, UNIQUEMENT sous `sm` (petit texte atténué) : une
   * info secondaire utile sur petit écran (ex. montant d'un investissement). Contrairement à `mobileMeta` (variante média), elle S'AJOUTE au
   * sous-titre, elle ne le remplace pas. OPT-IN.
   */
  mobileEtat?: ReactNode
  /**
   * Petit texte atténué À DROITE DU TITRE, sur la même ligne, UNIQUEMENT sous `sm`
   * (ex. date « JJ/MM/AA » de la carte OT). Le titre se tronque avant lui. OPT-IN.
   */
  mobileTitreFin?: ReactNode
  /**
   * Actions (boutons icône) — ANCIEN mode. Un clic dessus ne déclenche pas
   * `onClick`. Révélées au survol. Conservé pour les pages non encore migrées ;
   * remplacé à terme par `menuActions`.
   */
  actions?: ReactNode
  /**
   * Actions présentées en MENU : clic droit / appui long sur la card ouvrent un
   * menu contextuel. Aucun bouton déclencheur visible (kebab retiré, choix PO) —
   * c'est la seule façon d'y accéder. Prime sur `actions`. La page filtre selon
   * les permissions.
   */
  menuActions?: RowAction[]
  /**
   * Accent de STATUT sur la card elle-même : un liseré coloré au bord gauche,
   * selon la tonalité sémantique (même code couleur que `StatusBadge`). OPT-IN —
   * sans ce prop, aucun liseré. La page mappe son statut métier → `tone`.
   */
  tone?: StatusTone
  /** Rend toute la ligne cliquable (drill-down). */
  onClick?: () => void
  /** Surcharge le nom accessible de la ligne cliquable (défaut : le titre visible). */
  titleLabel?: string
  /**
   * Densité (hauteur) de la carte, cadrée par le composant pour rester homogène :
   * `'md'` par défaut (variante média `h-16` puis `h-20` dès `sm`, standard `py-3`), `'sm'` plus
   * compacte, `'xs'` la plus dense (variante média `h-11`, texte
   * réduit — pour les listes très denses type tableau de bord). La vignette média
   * suit (`h-full`). `fine` (h-12) nomme la hauteur que les listes
   * d'opérations et de modèles liés posaient jusqu'ici à la main via
   * `className="h-12"` — hors du système, donc invisible du squelette.
   * `xs` et `fine` coexistent volontairement (voir `MEDIA_HEIGHT`).
   */
  size?: 'xs' | 'fine' | 'sm' | 'md'
  className?: string
}

/** Densités d'une ligne de liste. */
export type ListRowSize = NonNullable<ListRowProps['size']>

/**
 * Hauteur de la carte média / padding vertical de la carte standard, par densité.
 *
 * EXPORTÉE : c'est la source unique des hauteurs de ligne, consommée aussi par
 * `ListRowSkeletons`. La dupliquer approximativement côté squelette produisait
 * mécaniquement le saut de mise en page que `ui.md` interdit (la brique n'avait
 * que deux hauteurs pour les quatre densités réelles, dont une — `h-12` — qui ne
 * correspondait à AUCUNE ligne existante).
 */
/**
 * `xs` (h-11) et `fine` (h-12) ne diffèrent que de 4 px, et la question de les
 * fusionner revient à chaque audit. **Tranché : on garde les deux.** Les deux
 * familles ne se côtoient jamais à l'écran — `xs` ne sert que dans les cartes du
 * tableau de bord (calibrées au pixel pour le « fill-or-scroll »), `fine` que
 * dans les sections d'une fiche (opérations, modèles). L'écart est donc invisible
 * en pratique, et les fusionner ferait bouger six emplacements pour un gain nul.
 */
export const MEDIA_HEIGHT: Record<ListRowSize, string> = {
  xs: 'h-11',
  fine: 'h-12',
  sm: 'h-14',
  // Téléphone : carré de 64 px (décision PO 11/12/2026) — trois lignes de texte
  // y tiennent (24 + 20 + 16) ; 80 px au-dessus de `sm`.
  md: 'h-16 sm:h-20',
}
const ROW_PADDING: Record<ListRowSize, string> = {
  xs: 'py-1',
  fine: 'py-1',
  sm: 'py-1.5',
  md: 'py-3',
}

// Liseré d'accent (bord gauche) par tonalité de statut — même code couleur que
// `StatusBadge`. `border-l-4` épaissit le bord gauche existant de la card.
const TONE_ACCENT: Record<StatusTone, string> = {
  neutral: 'border-l-4 border-l-muted-foreground/30',
  success: 'border-l-4 border-l-success',
  warning: 'border-l-4 border-l-warning',
  destructive: 'border-l-4 border-l-destructive',
  info: 'border-l-4 border-l-info',
  violet: 'border-l-4 border-l-violet',
  yellow: 'border-l-4 border-l-yellow',
  orange: 'border-l-4 border-l-orange',
  rose: 'border-l-4 border-l-rose',
}

/**
 * Ligne de liste générique, pleine largeur, à colonnes alignées (« tableau en
 * cartes ») : `[icône?] [titre + sous-titre?] [badges?] [méta?] [actions?]`.
 * Aucune logique métier → réutilisable partout, à empiler via `listStack`
 * (`src/lib/responsive.ts`).
 *
 * Cliquable : un vrai `<button>` ÉTIRÉ en overlay (`absolute inset-0`) porte
 * l'action — clavier natif (Entrée/Espace), focus visible sur toute la ligne, et
 * surtout AUCUN élément interactif imbriqué. Les actions, `badges` et
 * `mobileBadge`, posés au-dessus (`z-10`), restent donc indépendants du
 * drill-down sans `stopPropagation` — un élément cliquable peut être glissé
 * dans `badges`/`mobileBadge` (ex. icône documents) sans conflit de clic.
 *
 * Menu : si `menuActions` est fourni, la card devient déclencheur d'un menu
 * contextuel (clic droit / appui long), sans aucun bouton visible en
 * permanence (le clic droit n'ouvre PAS le drill-down — qui ne réagit qu'au
 * clic gauche).
 */
export function ListRow({
  icon,
  media,
  title,
  subtitle,
  badges,
  meta,
  mobileMeta,
  mobileBadge,
  mobileEtat,
  mobileTitreFin,
  tone,
  metaEtiree = false,
  actions,
  menuActions,
  onClick,
  titleLabel,
  size = 'md',
  className,
}: ListRowProps) {
  const clickable = onClick !== undefined
  // Densité `xs` : titre/sous-titre et espacements réduits, pour que le contenu reste
  // proportionné dans une ligne média plus basse (`h-11`).
  const dense = size === 'xs'
  // Nom accessible du bouton overlay = le TITRE VISIBLE (source unique via
  // `aria-labelledby`), pour ne pas dédoubler l'annonce au lecteur d'écran.
  // `titleLabel` reste une surcharge optionnelle (titre non textuel, etc.).
  const titleId = useId()

  const hasMenu = menuActions !== undefined && menuActions.length > 0
  // `menuActions` s'ouvre UNIQUEMENT au clic droit / appui long — AUCUN bouton
  // déclencheur visible (kebab retiré, choix PO). Le slot d'actions ne sert plus
  // qu'à l'ancien prop `actions` (sous-listes/éditeurs non migrés).
  const showActionsSlot = actions !== undefined

  let card: ReactNode

  // Variante MÉDIA : vignette carrée collée au bord gauche (sans marge ni
  // padding), pleine hauteur ; card à HAUTEUR FIXE. Titre tronqué (1 ligne),
  // sous-titre tronqué proprement (1 ligne, toujours réservé pour une mise en
  // page stable). `overflow-hidden` rogne la
  // vignette aux coins arrondis → l'anneau de focus passe en `ring-inset`.
  if (media !== undefined) {
    card = (
      <div
        className={cn(
          'group relative flex items-stretch overflow-hidden rounded-lg border bg-card',
          MEDIA_HEIGHT[size],
          tone !== undefined && TONE_ACCENT[tone],
          clickable && 'transition-colors hover:bg-accent/40',
          className,
        )}
      >
        {clickable && (
          <button
            type="button"
            onClick={onClick}
            aria-labelledby={titleLabel === undefined ? titleId : undefined}
            aria-label={titleLabel}
            className="absolute inset-0 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset"
          />
        )}
        <div className="aspect-square h-full shrink-0">{media}</div>
        <div
          className={cn(
            'flex min-w-0 flex-1 items-center',
            dense ? 'gap-2 px-3' : 'gap-2 px-3 sm:gap-3 sm:px-4',
          )}
        >
          <div className={cn('min-w-0 flex-1', metaEtiree && 'sm:flex-none')}>
            <div className="flex items-baseline gap-2">
              <div
                id={titleId}
                className={cn(
                  'min-w-0 flex-1 truncate font-medium',
                  dense && 'text-sm',
                )}
              >
                {title}
              </div>
              {mobileTitreFin !== undefined && (
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums sm:hidden">
                  {mobileTitreFin}
                </span>
              )}
            </div>
            {/* Ligne de description TOUJOURS présente (espace insécable si vide) →
                titre et description à position STABLE, qu'il y ait une description
                ou non. Tronquée sur UNE seule ligne. */}
            <div
              className={cn(
                'truncate text-muted-foreground',
                dense ? 'text-xs' : 'text-sm',
                // `mobileMeta` fourni → on masque la description sous `sm` pour
                // libérer la place à l'info clé sans casser la hauteur fixe.
                mobileMeta !== undefined && 'hidden sm:block',
              )}
            >
              {subtitle ?? ' '}
            </div>
            {/* Repli mobile : info clé sous le titre (sous `sm` uniquement). */}
            {mobileMeta !== undefined && (
              <div className="truncate text-xs text-muted-foreground sm:hidden">
                {mobileMeta}
              </div>
            )}
            {/* 3e ligne mobile : temporalité (date courte, périodicité…). */}
            {mobileEtat !== undefined && (
              <div className="truncate text-xs leading-4 text-muted-foreground sm:hidden">
                {mobileEtat}
              </div>
            )}
          </div>
          {mobileBadge !== undefined && (
            <div className="relative z-10 flex shrink-0 items-center sm:hidden">
              {mobileBadge}
            </div>
          )}
          {badges !== undefined && (
            <div className="relative z-10 hidden shrink-0 items-center gap-2 sm:flex">
              {badges}
            </div>
          )}
          {meta !== undefined && (
            <div
              className={cn(
                'hidden text-sm text-muted-foreground sm:block',
                metaEtiree ? 'min-w-0 flex-1 sm:ml-4' : 'shrink-0',
              )}
            >
              {meta}
            </div>
          )}
          {showActionsSlot && (
            <div className="relative z-10 flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
              {actions}
            </div>
          )}
        </div>
      </div>
    )
  } else {
    card = (
      <div
        className={cn(
          'group relative flex items-center gap-2 rounded-lg border bg-card px-3 sm:gap-3 sm:px-4',
          ROW_PADDING[size],
          tone !== undefined && TONE_ACCENT[tone],
          clickable && 'transition-colors hover:bg-accent/40',
          className,
        )}
      >
        {clickable && (
          <button
            type="button"
            onClick={onClick}
            aria-labelledby={titleLabel === undefined ? titleId : undefined}
            aria-label={titleLabel}
            className="absolute inset-0 rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          />
        )}
        {icon !== undefined && (
          <span className="shrink-0 text-muted-foreground">{icon}</span>
        )}
        <div className={cn('min-w-0 flex-1', metaEtiree && 'sm:flex-none')}>
          <div className="flex items-baseline gap-2">
            <div id={titleId} className="min-w-0 flex-1 truncate font-medium">
              {title}
            </div>
            {mobileTitreFin !== undefined && (
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums sm:hidden">
                {mobileTitreFin}
              </span>
            )}
          </div>
          {subtitle !== undefined && (
            <div className="line-clamp-2 text-sm text-muted-foreground">
              {subtitle}
            </div>
          )}
          {/* Repli mobile : info clé (portée, type/seuils…) sous le sous-titre,
              uniquement sous `sm` où `badges`/`meta` à droite sont masqués. */}
          {mobileMeta !== undefined && (
            <div className="truncate text-xs text-muted-foreground sm:hidden">
              {mobileMeta}
            </div>
          )}
          {mobileEtat !== undefined && (
            <div className="truncate text-xs leading-4 text-muted-foreground sm:hidden">
              {mobileEtat}
            </div>
          )}
        </div>
        {mobileBadge !== undefined && (
          <div className="relative z-10 flex shrink-0 items-center sm:hidden">
            {mobileBadge}
          </div>
        )}
        {badges !== undefined && (
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            {badges}
          </div>
        )}
        {meta !== undefined && (
          <div
            className={cn(
              'hidden text-sm text-muted-foreground sm:block',
              metaEtiree ? 'min-w-0 flex-1 sm:ml-4' : 'shrink-0',
            )}
          >
            {meta}
          </div>
        )}
        {showActionsSlot && (
          <div className="relative z-10 flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            {actions}
          </div>
        )}
      </div>
    )
  }

  // Menu contextuel : la card devient déclencheur (clic droit + appui long).
  // Le clic GAUCHE conserve le drill-down (le bouton overlay ne réagit pas au
  // bouton droit).
  if (hasMenu) {
    // modal={false} : sinon, ouvrir un dialog (Modifier/Supprimer) depuis un item
    // laisse `pointer-events: none` sur <body> (bug Radix connu menu→dialog) → le
    // dialog s'affiche mais devient inclickable. Le menu ferme toujours au clic
    // extérieur / Échap (DismissableLayer), donc aucune perte de comportement.
    return (
      <ContextMenu modal={false}>
        <ContextMenuTrigger asChild>{card}</ContextMenuTrigger>
        <RowContextMenuContent actions={menuActions} />
      </ContextMenu>
    )
  }

  return card
}
