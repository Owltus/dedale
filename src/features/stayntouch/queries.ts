import { queryOptions, skipToken } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

/**
 * État des chambres StayNTouch (migration 199). Deux lectures :
 *  - `connexions` : état de la connexion des sites que la personne peut régler
 *    (`stayntouch_connexions_public`, admin / manager / technicien du site) ;
 *  - `chambres` : l'état courant des chambres d'UN site, ~80 lignes, en une requête,
 *    croisé côté écran par numéro (jamais joint aux 4 000 DI de la liste).
 * La RLS ne montre l'occupation qu'à admin / manager / technicien (D5) : pour les
 * autres, la liste est vide et aucun badge n'apparaît.
 */
export const stayntouchQueries = {
  /** `actif` faux (rôle non concerné) → aucune requête. */
  connexions: (actif = true) =>
    queryOptions({
      queryKey: ['stayntouch', 'connexions'],
      queryFn: actif
        ? async () => {
            const { data, error } = await supabase.rpc(
              'stayntouch_connexions_public',
            )
            if (error) throw error
            return data
          }
        : skipToken,
      refetchInterval: 60_000,
      retry: false,
    }),

  chambresAll: () => ['chambres_etat'] as const,

  chambres: (siteId: string | null) =>
    queryOptions({
      queryKey: [...stayntouchQueries.chambresAll(), siteId],
      queryFn: siteId
        ? async ({ signal }) => {
            const { data } = await supabase
              .from('chambres_etat')
              .select(
                'local_id, numero_pms, etat_acces, accessible, menage, pickup, matin, apres_midi, late, early, arrivee_heure, depart_heure, hors_service_jusqu_au, pms_le',
              )
              .eq('site_id', siteId)
              .abortSignal(signal)
              .throwOnError()
            return new Map(data.map((c) => [c.numero_pms, c]))
          }
        : skipToken,
      // Le temps réel prévient des changements ; ceci rattrape une synchro qui cale
      // (le badge passe alors en « état inconnu » au bout de 15 min).
      refetchInterval: 5 * 60_000,
    }),
}

export type ConnexionStayntouch =
  Database['public']['Functions']['stayntouch_connexions_public']['Returns'][number]

export type EtatChambre = Pick<
  Database['public']['Tables']['chambres_etat']['Row'],
  | 'local_id'
  | 'numero_pms'
  | 'etat_acces'
  | 'accessible'
  | 'menage'
  | 'pickup'
  | 'matin'
  | 'apres_midi'
  | 'late'
  | 'early'
  | 'arrivee_heure'
  | 'depart_heure'
  | 'hors_service_jusqu_au'
  | 'pms_le'
>
