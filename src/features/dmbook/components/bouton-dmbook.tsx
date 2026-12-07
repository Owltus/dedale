import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
// Logo de la plateforme : image importée (Vite l'empreinte et la met en cache),
// rangée dans la feature qui l'utilise ; original fourni par le PO, réduit à 96 px.
import logoDmbook from '../assets/logo-dmbook.webp'
import { TooltipIconButton } from '@/components/common/tooltip-icon-button'
import { dmbookQueries } from '../queries'
import { ConnexionDmbookDialog } from './connexion-dmbook-dialog'

interface BoutonDmbookProps {
  siteId: string
  siteNom: string
}

/**
 * Bouton « Connexion Dmbook » de l'en-tête de la page Demandes (D18-D19) :
 * admin, manager et technicien du site (garde portée par l'appelant, la base
 * re-vérifie). Ouvre le réglage de la connexion du site affiché.
 */
export function BoutonDmbook({ siteId, siteNom }: BoutonDmbookProps) {
  const [ouvert, setOuvert] = useState(false)
  const connexions = useQuery(dmbookQueries.connexions())
  const connexion = connexions.data?.find((c) => c.site_id === siteId) ?? null
  const relie = connexion?.etat === 'ok'
  return (
    <>
      <TooltipIconButton
        icon={
          <img src={logoDmbook} alt="" className="size-full object-cover" />
        }
        label={relie ? `Dmbook : ${siteNom} est connecté` : 'Connexion Dmbook'}
        variant="outline"
        // Le logo (carré) remplit tout le bouton, comme une tuile d'application.
        className="overflow-hidden p-0 hover:opacity-85"
        onClick={() => setOuvert(true)}
      />
      <ConnexionDmbookDialog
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
