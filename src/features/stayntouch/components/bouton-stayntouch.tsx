import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
// Logo de la plateforme : image importée (Vite l'empreinte et la met en cache),
// rangée dans la feature qui l'utilise ; original fourni par le PO, réduit à 96 px.
import logoStayNTouch from '../assets/logo-stayntouch.webp'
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
        icon={
          <img src={logoStayNTouch} alt="" className="size-full object-cover" />
        }
        label={
          relie
            ? `StayNTouch : état des chambres de ${siteNom} à jour`
            : 'Connexion StayNTouch (état des chambres)'
        }
        variant="outline"
        // Le logo (carré) remplit tout le bouton, comme une tuile d'application.
        className="overflow-hidden p-0 hover:opacity-85"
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
