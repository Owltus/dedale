import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BedDouble } from 'lucide-react'
import { TooltipIconButton } from '@/components/common/tooltip-icon-button'
import { stayntouchQueries } from '../queries'
import { ConnexionStayntouchDialog } from './connexion-stayntouch-dialog'

interface BoutonStayntouchProps {
  siteId: string
  siteNom: string
}

/**
 * Bouton « Connexion StayNTouch » de l'en-tête de la page Demandes : admin,
 * manager et technicien du site (garde portée par l'appelant, la base
 * re-vérifie). Ouvre le réglage de la connexion du site affiché.
 */
export function BoutonStayntouch({ siteId, siteNom }: BoutonStayntouchProps) {
  const [ouvert, setOuvert] = useState(false)
  const connexions = useQuery(stayntouchQueries.connexions())
  const connexion = connexions.data?.find((c) => c.site_id === siteId) ?? null
  const relie = connexion?.etat === 'ok'
  return (
    <>
      <TooltipIconButton
        icon={<BedDouble />}
        label={
          relie
            ? `StayNTouch : état des chambres de ${siteNom} à jour`
            : 'Connexion StayNTouch (état des chambres)'
        }
        variant="outline"
        onClick={() => setOuvert(true)}
      />
      <ConnexionStayntouchDialog
        key={`${siteId}-${String(ouvert)}`}
        open={ouvert}
        onOpenChange={setOuvert}
        siteId={siteId}
        siteNom={siteNom}
        connexion={connexion}
      />
    </>
  )
}
