import { lazy, Suspense, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BedDouble } from 'lucide-react'
import { useCurrentRole } from '@/hooks/use-current-role'
import { useSiteContext } from '@/features/sites/site-context'
import { Button } from '@/components/ui/button'
import { ROLES_CHAMBRES } from '../etat'
import { stayntouchQueries } from '../queries'
// Chargée seulement à l'ouverture : le formulaire n'entre pas dans chaque page.
const ConnexionStayntouchDialog = lazy(() =>
  import('./connexion-stayntouch-dialog').then((m) => ({
    default: m.ConnexionStayntouchDialog,
  })),
)

/**
 * Bandeau « StayNTouch » du SITE ACTIF, pour admin, manager et technicien du site,
 * seulement quand la lecture de l'état des chambres est arrêtée (connexion perdue,
 * code demandé, jamais connecté). Un site sans connexion StayNTouch n'affiche rien.
 */
export function BandeauStayntouch() {
  const { data: role } = useCurrentRole()
  const { activeSite } = useSiteContext()
  const concerne =
    !!role && (ROLES_CHAMBRES as readonly string[]).includes(role)
  const connexions = useQuery(stayntouchQueries.connexions(concerne))
  const [ouvert, setOuvert] = useState(false)

  const c = connexions.data?.find((x) => x.site_id === activeSite?.id) ?? null
  if (!concerne || !c || c.etat === 'ok' || c.etat === 'pause') return null

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-warning/20 bg-warning/10 px-4 py-2 text-sm"
    >
      <BedDouble className="size-4 shrink-0 text-warning" />
      <div className="min-w-0 flex-1">
        <span>
          L’état des chambres de {c.site_nom} n’est plus lu dans StayNTouch
          {c.etat === 'code_requis' ? ' : StayNTouch demande un code.' : '.'}
        </span>
        {c.message && (
          <span className="block text-muted-foreground">{c.message}</span>
        )}
      </div>
      <Button size="sm" variant="outline" onClick={() => setOuvert(true)}>
        Régler
      </Button>
      {ouvert && (
        <Suspense fallback={null}>
          <ConnexionStayntouchDialog
            open={ouvert}
            onOpenChange={setOuvert}
            siteId={c.site_id}
            siteNom={c.site_nom}
            connexion={c}
          />
        </Suspense>
      )}
    </div>
  )
}
