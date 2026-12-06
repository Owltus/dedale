import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invokeFunction } from '@/lib/edge'
import { stayntouchQueries } from './queries'

interface Reponse {
  etat: string
  message: string
}

export interface ReglageStayntouch {
  siteId: string
  /** Adresse de StayNTouch dans le navigateur (…/staff/h/<hôtel>). */
  adresse: string
  identifiant: string
  /** Vide = on garde le mot de passe déjà enregistré. */
  motDePasse: string
}

/**
 * Gestes de connexion à StayNTouch pour UN site (Edge Function `stayntouch-connexion`).
 * Le serveur fait UNE tentative : aucun nouvel essai ici.
 */
export function useConnexionStayntouch() {
  const queryClient = useQueryClient()
  const relire = async () => {
    await queryClient.invalidateQueries({
      queryKey: stayntouchQueries.connexions().queryKey,
    })
    await queryClient.invalidateQueries({
      queryKey: stayntouchQueries.chambresAll(),
    })
  }
  const enregistrer = useMutation({
    mutationFn: (r: ReglageStayntouch) =>
      invokeFunction<Reponse>('stayntouch-connexion', {
        action: 'enregistrer',
        site_id: r.siteId,
        adresse: r.adresse,
        identifiant: r.identifiant,
        mot_de_passe: r.motDePasse,
      }),
    onSettled: relire,
  })
  const connecter = useMutation({
    mutationFn: (siteId: string) =>
      invokeFunction<Reponse>('stayntouch-connexion', {
        action: 'connecter',
        site_id: siteId,
      }),
    onSettled: relire,
  })
  return { enregistrer, connecter }
}
