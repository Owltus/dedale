import { useId, type ComponentType, type ReactNode } from 'react'
import { BedDouble } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useCurrentRole } from '@/hooks/use-current-role'
import { useRealtimeRefresh } from '@/hooks/use-realtime-refresh'
import {
  EPAISSEUR_ICONE_MEDIA,
  RowMediaIcon,
  tailleIconeMedia,
} from '@/components/common/row-media-icon'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  couleurMot,
  estPerime,
  LIBELLE_ACCES,
  moitiesBadge,
  numerosChambres,
  ROLES_CHAMBRES,
} from '../etat'
import { stayntouchQueries, type EtatChambre } from '../queries'

/** Icône lucide (ou équivalente) dont on peut fixer la couleur et l'épaisseur des traits. */
type IconeColorable = ComponentType<{
  className?: string
  color?: string
  strokeWidth?: number
}>

const heure = (iso: string) =>
  new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })

/** Lignes du détail au survol (le carré de couleur n'a pas de texte). */
function detailsChambre(e: EtatChambre, maintenant: Date): string[] {
  const perime = estPerime(e.pms_le, maintenant)
  const m = moitiesBadge(e)
  return [
    `Chambre ${e.numero_pms} — ${perime ? 'état trop ancien, à vérifier dans StayNTouch' : (LIBELLE_ACCES[e.etat_acces] ?? e.etat_acces)}`,
    perime
      ? null
      : m.unique
        ? `Toute la journée : ${m.matin}`
        : `Matin : ${m.matin} · Après-midi : ${m.apresMidi}`,
    e.pickup ? 'Pickup : intervention signalée par la gouvernante' : null,
    e.depart_heure ? `Départ prévu : ${e.depart_heure}` : null,
    e.arrivee_heure ? `Arrivée prévue : ${e.arrivee_heure}` : null,
    e.hors_service_jusqu_au
      ? `Hors service jusqu’au ${new Date(e.hors_service_jusqu_au).toLocaleDateString('fr-FR')}`
      : null,
    `StayNTouch lu à ${heure(e.pms_le)}`,
  ].filter((x): x is string => x !== null)
}

/**
 * Couleurs d'une chambre (D4 revu le 07/12/2026) : matin, après-midi. `null` si
 * l'état est périmé (plus de 15 min).
 */
function couleursChambre(
  e: EtatChambre,
  maintenant = new Date(),
): { matin: string; apresMidi: string } | null {
  if (estPerime(e.pms_le, maintenant)) return null
  return { matin: couleurMot(e.matin), apresMidi: couleurMot(e.apres_midi) }
}

/**
 * L'ICÔNE elle-même colorée, sans texte : traits du matin en haut à gauche,
 * de l'après-midi en bas à droite, coupure nette en diagonale (dégradé SVG à
 * deux arrêts confondus, en coordonnées de la grille 24 × 24 des icônes lucide,
 * pour que tous les traits partagent la même diagonale). Une seule couleur si
 * les deux moitiés sont identiques.
 */
function IconeBicolore({
  icon: Icon,
  couleurs,
  className,
  epaisseur = 2.5,
}: {
  icon: IconeColorable
  couleurs: { matin: string; apresMidi: string }
  className?: string
  epaisseur?: number
}) {
  const id = `chambre-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  if (couleurs.matin === couleurs.apresMidi)
    return (
      <Icon
        className={className}
        color={couleurs.matin}
        strokeWidth={epaisseur}
      />
    )
  return (
    <>
      <svg aria-hidden className="absolute size-0">
        <defs>
          <linearGradient
            id={id}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="24"
            y2="24"
          >
            <stop offset="0.5" style={{ stopColor: couleurs.matin }} />
            <stop offset="0.5" style={{ stopColor: couleurs.apresMidi }} />
          </linearGradient>
        </defs>
      </svg>
      <Icon
        className={className}
        color={`url(#${id})`}
        strokeWidth={epaisseur}
      />
    </>
  )
}

/** Déclencheur d'infobulle de détail, commun au carré et à la vignette de ligne. */
function AvecDetail({
  etat,
  className,
  children,
}: {
  etat: EtatChambre
  className?: string
  children?: ReactNode
}) {
  const details = detailsChambre(etat, new Date())
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span role="img" aria-label={details.join('. ')} className={className}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {details.map((d) => (
          <span key={d} className="block">
            {d}
          </span>
        ))}
      </TooltipContent>
    </Tooltip>
  )
}

/**
 * Petit lit aux couleurs d'UNE chambre (matin / après-midi en diagonale,
 * couleurs de l'extension), détail au survol. État de plus de 15 min → lit
 * gris : on ne décide pas d'entrer sur un état périmé. Le PICKUP (D3) se voit
 * au NOM de la chambre, en orange (`LieuChambres`, `enPickup`).
 */
export function BadgeChambre({ etat: e }: { etat: EtatChambre }) {
  const couleurs = couleursChambre(e)
  return (
    <AvecDetail
      etat={e}
      className="relative inline-flex shrink-0 align-middle text-muted-foreground"
    >
      {couleurs ? (
        <IconeBicolore
          icon={BedDouble}
          couleurs={couleurs}
          className="size-4"
        />
      ) : (
        <BedDouble className="size-4 opacity-60" />
      )}
    </AvecDetail>
  )
}

/**
 * Vignette (`media`) d'une ligne de liste : l'icône habituelle, sur le fond de
 * couleur de la première chambre du lieu qui a un état. Sans chambre ni état →
 * vignette grise habituelle.
 */
export function MediaChambre({
  lieu,
  etats,
  icon: Icon,
  size,
}: {
  lieu: string | null
  etats: Map<string, EtatChambre> | undefined
  icon: IconeColorable
  size?: 'xs' | 'sm' | 'md' | 'lg'
}) {
  const e = etats
    ? numerosChambres(lieu)
        .map((n) => etats.get(n))
        .find((x) => !!x)
    : undefined
  const couleurs = e ? couleursChambre(e) : null
  if (!e || !couleurs) return <RowMediaIcon icon={Icon} size={size} />
  return (
    // Même vignette grise que d'habitude : c'est l'icône qui porte les couleurs.
    // z-10 : au-dessus du bouton de la ligne, pour que le survol montre le détail.
    <AvecDetail
      etat={e}
      className="relative z-10 flex size-full items-center justify-center bg-muted"
    >
      <IconeBicolore
        icon={Icon}
        couleurs={couleurs}
        className={tailleIconeMedia(size)}
        epaisseur={EPAISSEUR_ICONE_MEDIA}
      />
    </AvecDetail>
  )
}

/** État courant des chambres du site, tenu à jour en temps réel. Vide hors des rôles concernés (D5). */
export function useEtatChambres(siteId: string | null) {
  const { data: role } = useCurrentRole()
  const concerne =
    !!role && (ROLES_CHAMBRES as readonly string[]).includes(role)
  useRealtimeRefresh('chambres_etat', stayntouchQueries.chambresAll())
  return useQuery({
    ...stayntouchQueries.chambres(concerne ? siteId : null),
  }).data
}

/**
 * Badges des chambres citées dans un texte de lieux (« Chambre 214, Chambre 109 »).
 * Rien si aucune chambre, si la personne ne voit pas l'occupation, ou si la chambre
 * n'a pas d'état StayNTouch.
 */
export function BadgesChambres({
  lieu,
  etats,
}: {
  lieu: string | null
  etats: Map<string, EtatChambre> | undefined
}) {
  if (!etats || etats.size === 0) return null
  const liste = numerosChambres(lieu)
    .map((n) => etats.get(n))
    .filter((e): e is EtatChambre => !!e)
  if (liste.length === 0) return null
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {liste.map((e) => (
        <BadgeChambre key={e.numero_pms} etat={e} />
      ))}
    </span>
  )
}

/** Classes du nom d'une chambre en pickup (signal de la gouvernante, D3). */
export const CLASSE_PICKUP = 'font-semibold text-orange'

/** Le texte de lieu cite-t-il une chambre en pickup (état frais seulement) ? */
export function enPickup(
  lieu: string | null,
  etats: Map<string, EtatChambre> | undefined,
): boolean {
  if (!etats) return false
  const maintenant = new Date()
  return numerosChambres(lieu).some((n) => {
    const e = etats.get(n)
    return !!e?.pickup && !estPerime(e.pms_le, maintenant)
  })
}

/**
 * Texte de lieux (« Chambre 512, Hall ») où chaque chambre en pickup est écrite
 * en orange, au lieu d'une pastille.
 */
export function LieuChambres({
  lieu,
  etats,
}: {
  lieu: string
  etats: Map<string, EtatChambre> | undefined
}) {
  const morceaux = lieu.split(', ')
  return (
    <span>
      {morceaux.map((m, i) => (
        <span key={`${m}-${String(i)}`}>
          {i > 0 && ', '}
          {enPickup(m, etats) ? (
            <span className={CLASSE_PICKUP}>
              {m}
              <span className="sr-only"> (pickup)</span>
            </span>
          ) : (
            m
          )}
        </span>
      ))}
    </span>
  )
}
