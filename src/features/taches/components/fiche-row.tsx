import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { DocumentIndicator } from '@/features/documents/components/document-indicator'
import type { DocumentMeta } from '@/features/documents/format'
import { formatDateAvecSemaineIso } from '@/lib/date'
import { ListRow } from '@/components/common/list-row'
import { RowMediaIcon } from '@/components/common/row-media-icon'
import { type StatusTone } from '@/components/common/status-badge'
import { StatutColonne } from '@/components/common/statut-colonne'
import type { RowAction } from '@/components/common/row-actions'

/** Lieu principal joint à une fiche (098) : le local et/ou l'équipement. */
export interface LieuPrincipal {
  locaux: { id: string; nom: string } | null
  equipements: { id: string; categories: { nom: string } | null } | null
}

/** « Chambre 214 · Climatiseur » : lieu principal d'une fiche, vide si aucun. */
export function lieuPrincipalTexte(f: LieuPrincipal): string {
  return [
    f.locaux?.nom,
    f.equipements && (f.equipements.categories?.nom ?? 'Équipement'),
  ]
    .filter(Boolean)
    .join(' · ')
}

/**
 * Ligne d'une FICHE À TÂCHES (Travaux, Événement) : icône, titre, lieu
 * principal + description en sous-titre, et à droite l'icône documents puis la
 * colonne statut / date. Source unique du rendu : pages Travaux et Événements,
 * onglets de la fiche d'un lieu.
 *
 * La colonne de droite est la brique COMMUNE `StatutColonne` (badge centré,
 * date avec semaine ISO en dessous), comme les cartes OT, DI, gamme et
 * catégorie : badges alignés d'une liste à l'autre. Sur téléphone, COULEUR
 * SEULE (liseré) : ni statut, ni date, ni icône documents (décision PO du
 * 11/12/2026). Au bureau, l'icône documents vit dans `badges`/`mobileBadge`, relevés
 * au-dessus de l'overlay de clic de `ListRow` : elle ouvre le document, pas
 * la fiche.
 */
export function FicheRow({
  icon,
  tone,
  titre,
  media,
  sousTitre,
  statutLabel,
  date,
  documents,
  onClick,
  menuActions,
}: {
  icon: LucideIcon
  tone: StatusTone
  titre: string
  /** Vignette à la place de l'icône grise (ex. couleurs de la chambre, StayNTouch). */
  media?: ReactNode
  sousTitre: ReactNode
  statutLabel: string
  /** Date qui SUIT le statut affiché (terminé → date de fin). ISO. */
  date: string
  documents: DocumentMeta[]
  onClick: () => void
  menuActions?: RowAction[]
}) {
  const indicateur =
    documents.length > 0 ? (
      <DocumentIndicator documents={documents} entiteNom={titre} size="sm" />
    ) : undefined
  const statutColonne = (
    <StatutColonne
      statut={{ label: statutLabel, tone }}
      meta={formatDateAvecSemaineIso(date)}
    />
  )
  const colonneDroite = (
    <div className="flex items-center gap-2">
      {indicateur}
      {statutColonne}
    </div>
  )
  return (
    <ListRow
      tone={tone}
      media={media ?? <RowMediaIcon icon={icon} />}
      title={titre}
      subtitle={sousTitre}
      onClick={onClick}
      badges={colonneDroite}
      menuActions={menuActions}
    />
  )
}
