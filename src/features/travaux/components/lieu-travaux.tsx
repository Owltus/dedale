import type { ReactNode } from 'react'
import { HardHat } from 'lucide-react'
import {
  enPickup,
  LieuChambres,
  MediaChambre,
} from '@/features/stayntouch/components/badge-chambre'
import type { EtatChambre } from '@/features/stayntouch/queries'
import { lieuPrincipalTexte } from '@/features/taches/components/fiche-row'
import { STATUTS_TRAVAUX_TERMINAUX } from '../etat'

type TravauxLigne = Parameters<typeof lieuPrincipalTexte>[0] & {
  statut_travaux_id: number
}

const enCours = (t: TravauxLigne) =>
  !(STATUTS_TRAVAUX_TERMINAUX as readonly number[]).includes(
    t.statut_travaux_id,
  )

/**
 * Sous-titre d'une ligne de travaux : « lieu · description ». Travaux non terminé
 * sur une chambre : la chambre en pickup s'écrit en orange (état StayNTouch).
 */
export function sousTitreTravaux(
  t: TravauxLigne,
  texteHabituel: string,
  etats: Map<string, EtatChambre> | undefined,
): ReactNode {
  const lieuTexte = lieuPrincipalTexte(t)
  if (!lieuTexte) return texteHabituel
  // Texte simple sauf chambre en pickup : seule raison de découper le sous-titre.
  if (!t.locaux || !enCours(t) || !enPickup(t.locaux.nom, etats))
    return `${lieuTexte} · ${texteHabituel}`
  const equipement = lieuTexte.slice(t.locaux.nom.length)
  return (
    <>
      <LieuChambres lieu={t.locaux.nom} etats={etats} />
      {`${equipement} · ${texteHabituel}`}
    </>
  )
}

/** Vignette d'une ligne de travaux : HardHat sur les couleurs de la chambre du lieu principal (non terminé). */
export function MediaTravaux({
  travaux: t,
  etats,
}: {
  travaux: TravauxLigne
  etats: Map<string, EtatChambre> | undefined
}) {
  return (
    <MediaChambre
      lieu={t.locaux?.nom ?? null}
      etats={enCours(t) ? etats : undefined}
      icon={HardHat}
    />
  )
}
