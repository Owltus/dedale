import { queryOptions, skipToken } from '@tanstack/react-query'
import { listeFr } from '@/lib/liste'
import { toutesLesLignes } from '@/lib/pagination'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { lireCompteursLieu } from './fiche-lieu'

export const localisationsQueries = {
  all: () => ['localisations'] as const,

  /**
   * Équipements du site pour la synthèse par lieu (equipements, 193) : local et flotte de chacun, TOUTES les lignes
   * (pas de plafond silencieux). Sert la vue « équipements par lieu ».
   */
  equipementsSynthese: (siteId: string | null) =>
    queryOptions({
      queryKey: [
        ...localisationsQueries.all(),
        'equipements-synthese',
        siteId,
      ] as const,
      queryFn:
        siteId === null
          ? skipToken
          : async ({ signal }) =>
              toutesLesLignes((debut, fin) =>
                supabase
                  .from('v_equipements_complet')
                  .select('id, local_id, categorie_nom')
                  .eq('site_id', siteId)
                  .order('id')
                  .range(debut, fin)
                  .abortSignal(signal)
                  .throwOnError(),
              ),
    }),

  /** Bâtiments actifs d'un site. */
  batiments: (siteId: string | null) =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'batiments', siteId] as const,
      queryFn:
        siteId === null
          ? skipToken
          : async ({ signal }) => {
              const { data } = await supabase
                .from('batiments')
                .select('*')
                .eq('site_id', siteId)
                .order('nom')
                .abortSignal(signal)
                .throwOnError()
              return data
            },
    }),

  /** Niveaux actifs d'un bâtiment. */
  niveaux: (batimentId: string | null) =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'niveaux', batimentId] as const,
      queryFn:
        batimentId === null
          ? skipToken
          : async ({ signal }) => {
              const { data } = await supabase
                .from('niveaux')
                .select('*')
                .eq('batiment_id', batimentId)
                .order('ordre')
                .order('nom')
                .abortSignal(signal)
                .throwOnError()
              return data
            },
    }),

  /** Locaux actifs d'un niveau. */
  locaux: (niveauId: string | null) =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'locaux', niveauId] as const,
      queryFn:
        niveauId === null
          ? skipToken
          : async ({ signal }) => {
              const { data } = await supabase
                .from('locaux')
                .select('*')
                .eq('niveau_id', niveauId)
                .order('nom')
                .abortSignal(signal)
                .throwOnError()
              return data
            },
    }),

  /**
   * UN lieu par son id : la ligne `locaux` + son chemin (`v_locaux_chemin` :
   * site, bâtiment, niveau, chemin court/complet, type). `null` quand le lieu
   * n'existe plus ou que la RLS le masque — cas normal, d'où `.maybeSingle()`.
   * Sert à la fiche du lieu et à la fabrique de lien (`useLienLieu`).
   */
  local: (localId: string | null) =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'local', localId] as const,
      queryFn:
        localId === null
          ? skipToken
          : ({ signal }) => fetchLieu(localId, signal),
    }),

  /**
   * Compteurs de la fiche d'un lieu (`fiche_local`, 183) : un nombre par
   * onglet, `null` quand le rôle ne voit pas l'onglet ; `null` global = lieu
   * invisible. La fonction lit OT, DI, travaux, événements : la fiche les
   * rafraîchit par le temps réel de ces tables (`LieuFiche`).
   */
  fiche: (localId: string | null) =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'fiche', localId] as const,
      queryFn:
        localId === null
          ? skipToken
          : async ({ signal }) => {
              const { data } = await supabase
                .rpc('fiche_local', { p_local_id: localId })
                .abortSignal(signal)
                .throwOnError()
              return lireCompteursLieu(data)
            },
      staleTime: 30_000,
    }),

  /**
   * Nombre de locaux par type de local, TOUS sites confondus visibles (la RLS
   * arbitre). Sert à chiffrer l'impact d'une modification de gabarit.
   */
  nbLocauxParType: () =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'nb-locaux-par-type'] as const,
      queryFn: async ({ signal }) => {
        const { data } = await supabase
          .from('locaux')
          .select('type_local_id')
          .not('type_local_id', 'is', null)
          .abortSignal(signal)
          .throwOnError()
        const counts = new Map<number, number>()
        for (const l of data) {
          counts.set(l.type_local_id, (counts.get(l.type_local_id) ?? 0) + 1)
        }
        return counts
      },
    }),

  /**
   * Arbre COMPLET des lieux du site (bâtiments → niveaux → locaux, noms,
   * rattachements et type de local) : sert à l'import CSV (réutiliser
   * l'existant, repérer les doublons) et au sélecteur de lieux du déploiement
   * en masse. Niveaux et locaux lus par pages (`toutesLesLignes`) : un site
   * dépasse vite 1 000 lieux, plafond que PostgREST applique en silence.
   */
  arbre: (siteId: string | null) =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'arbre', siteId] as const,
      queryFn:
        siteId === null
          ? skipToken
          : async ({ signal }) => {
              const { data: batiments } = await supabase
                .from('batiments')
                .select('id, nom')
                .eq('site_id', siteId)
                .order('nom')
                .order('id')
                .abortSignal(signal)
                .throwOnError()
              const batimentIds = batiments.map((b) => b.id)
              if (batimentIds.length === 0) {
                return { batiments, niveaux: [], locaux: [] }
              }
              const niveaux = await toutesLesLignes((debut, fin) =>
                supabase
                  .from('niveaux')
                  .select('id, nom, batiment_id')
                  .in('batiment_id', batimentIds)
                  .order('ordre')
                  .order('nom')
                  .order('id')
                  .range(debut, fin)
                  .abortSignal(signal)
                  .throwOnError(),
              )
              const niveauIds = niveaux.map((n) => n.id)
              if (niveauIds.length === 0)
                return { batiments, niveaux, locaux: [] }
              const locaux = await toutesLesLignes((debut, fin) =>
                supabase
                  .from('locaux')
                  .select('id, nom, niveau_id, type_local_id')
                  .in('niveau_id', niveauIds)
                  .order('nom')
                  .order('id')
                  .range(debut, fin)
                  .abortSignal(signal)
                  .throwOnError(),
              )
              return { batiments, niveaux, locaux }
            },
    }),

  /** Surface roulée par bâtiment du site (somme des locaux). */
  batimentsSurface: (siteId: string | null) =>
    queryOptions({
      queryKey: [
        ...localisationsQueries.all(),
        'batiments-surface',
        siteId,
      ] as const,
      queryFn:
        siteId === null
          ? skipToken
          : async ({ signal }) => {
              const { data } = await supabase
                .from('v_batiments_surface')
                .select(
                  'batiment_id, surface_m2, surface_chauffee_m2, volume_m3, capacite_personnes',
                )
                .eq('site_id', siteId)
                .abortSignal(signal)
                .throwOnError()
              return data
            },
    }),

  /** Surface roulée par niveau d'un bâtiment (somme des locaux). */
  niveauxSurface: (batimentId: string | null) =>
    queryOptions({
      queryKey: [
        ...localisationsQueries.all(),
        'niveaux-surface',
        batimentId,
      ] as const,
      queryFn:
        batimentId === null
          ? skipToken
          : async ({ signal }) => {
              const { data } = await supabase
                .from('v_niveaux_surface')
                .select(
                  'niveau_id, surface_m2, surface_chauffee_m2, volume_m3, capacite_personnes',
                )
                .eq('batiment_id', batimentId)
                .abortSignal(signal)
                .throwOnError()
              return data
            },
    }),

  /** Types de locaux actifs (référentiel global), pour le dropdown. */
  typesLocaux: () =>
    queryOptions({
      queryKey: [...localisationsQueries.all(), 'types-locaux'] as const,
      staleTime: 5 * 60_000,
      queryFn: async ({ signal }) => {
        const { data } = await supabase
          .from('types_locaux')
          .select('*')
          .eq('actif', true)
          .order('libelle')
          .abortSignal(signal)
          .throwOnError()
        return data
      },
    }),

  /**
   * Enfants BLOQUANTS d'une entité avant suppression (FK RESTRICT) : niveaux
   * d'un bâtiment, locaux d'un niveau, équipements d'un local. Sert à EXPLIQUER
   * en amont pourquoi la suppression est refusée (nombre + noms) plutôt que de
   * laisser la base renvoyer une erreur opaque. `null` = aucune cible → désactivée.
   * `staleTime: 0` → re-vérifie à chaque ouverture (l'utilisateur a pu vider
   * l'entité entre deux essais).
   */
  blockingChildren: (target: DeleteTarget | null) =>
    queryOptions({
      queryKey: [
        ...localisationsQueries.all(),
        'blocking',
        target?.kind ?? null,
        target?.id ?? null,
      ] as const,
      staleTime: 0,
      queryFn:
        target === null
          ? skipToken
          : ({ signal }) => fetchBlockingChildren(target, signal),
    }),

  /**
   * Liens d'un local supprimés EN CASCADE à sa suppression (DI, tâches de
   * travaux, documents) : ils ne BLOQUENT pas mais sont retirés silencieusement
   * → on les compte pour avertir. `null` = cible non-local → désactivée.
   */
  localCascade: (localId: string | null) =>
    queryOptions({
      queryKey: [
        ...localisationsQueries.all(),
        'local-cascade',
        localId,
      ] as const,
      staleTime: 0,
      queryFn:
        localId === null
          ? skipToken
          : ({ signal }) => fetchLocalCascadeLinks(localId, signal),
    }),
}

// --- Un lieu et son chemin ---

/** Ligne `locaux` enrichie de son chemin (bâtiment, niveau, site, type). */
export type LieuDetail = Tables<'locaux'> & {
  site_id: string | null
  batiment_id: string | null
  batiment_nom: string | null
  niveau_nom: string | null
  chemin_court: string | null
  chemin_complet: string | null
  type_local: string | null
}

/**
 * Lit un lieu et son chemin en parallèle. `null` si l'une des deux lectures
 * ne renvoie rien (lieu supprimé ou hors des sites de la personne).
 */
export async function fetchLieu(
  localId: string,
  signal: AbortSignal,
): Promise<LieuDetail | null> {
  const [{ data: local }, { data: chemin }] = await Promise.all([
    supabase
      .from('locaux')
      .select('*')
      .eq('id', localId)
      .abortSignal(signal)
      .maybeSingle()
      .throwOnError(),
    supabase
      .from('v_locaux_chemin')
      .select(
        'site_id, batiment_id, batiment_nom, niveau_nom, chemin_court, chemin_complet, type_local',
      )
      .eq('local_id', localId)
      .abortSignal(signal)
      .maybeSingle()
      .throwOnError(),
  ])
  if (!local || !chemin) return null
  return { ...chemin, ...local }
}

// --- Blocage de suppression (FK RESTRICT dans la hiérarchie des lieux) ---

export type DeleteKind = 'batiment' | 'niveau' | 'local'
export interface DeleteTarget {
  kind: DeleteKind
  id: string
}

const CONTAINER_NOUN: Record<DeleteKind, string> = {
  batiment: 'bâtiment',
  niveau: 'niveau',
  local: 'local',
}
const CHILD_NOUN: Record<DeleteKind, { sing: string; plur: string }> = {
  batiment: { sing: 'niveau', plur: 'niveaux' },
  niveau: { sing: 'local', plur: 'locaux' },
  local: { sing: 'équipement', plur: 'équipements' },
}

function toBlocking(data: { nom: string | null }[] | null) {
  // `equipements.nom` est facultatif (104) : un équipement sans nom
  // personnalisé s'affiche sous un libellé générique dans ce cas précis
  // (liste de blocage, pas de sous-catégorie disponible ici pour un repli
  // plus précis).
  const names = (data ?? []).map((r) => r.nom ?? 'Équipement')
  return { count: names.length, names }
}

/**
 * Compte et NOMME les enfants qui empêchent la suppression d'une entité de la
 * hiérarchie des lieux (relations en `ON DELETE RESTRICT`). Le local n'est PAS
 * une feuille : `equipements.local_id` est RESTRICT. Charge la colonne `nom`
 * seule (charge utile minime) — la liste, tronquée à l'affichage, répond au
 * « mais quoi ? ». Utilisé par la confirmation (en amont) ET par les mutations
 * (filet de sécurité). La base reste l'arbitre réel.
 */
export async function fetchBlockingChildren(
  target: DeleteTarget,
  signal?: AbortSignal,
): Promise<{ count: number; names: string[] }> {
  switch (target.kind) {
    case 'batiment': {
      const q = supabase
        .from('niveaux')
        .select('nom')
        .eq('batiment_id', target.id)
        .order('nom')
      const { data } = await (signal ? q.abortSignal(signal) : q).throwOnError()
      return toBlocking(data)
    }
    case 'niveau': {
      const q = supabase
        .from('locaux')
        .select('nom')
        .eq('niveau_id', target.id)
        .order('nom')
      const { data } = await (signal ? q.abortSignal(signal) : q).throwOnError()
      return toBlocking(data)
    }
    case 'local': {
      // 105 : plus de colonne nom sur equipements — l'identifiant
      // (code_inventaire, généré par la base) en tient lieu pour cette
      // liste de blocage. Alias `nom` : réutilise toBlocking tel quel.
      const q = supabase
        .from('equipements')
        .select('nom:code_inventaire')
        .eq('local_id', target.id)
        .order('code_inventaire')
      const { data } = await (signal ? q.abortSignal(signal) : q).throwOnError()
      return toBlocking(data)
    }
  }
}

/** Phrase de blocage : « Ce niveau contient 3 locaux. Vide-le d'abord… ». */
export function blockingReason(kind: DeleteKind, count: number): string {
  const noun = count > 1 ? CHILD_NOUN[kind].plur : CHILD_NOUN[kind].sing
  return `Ce ${CONTAINER_NOUN[kind]} contient ${String(count)} ${noun}. Vide-le d’abord pour pouvoir le supprimer.`
}

/** Titre de la liste des enfants bloquants : « Locaux à supprimer d'abord : ». */
export function blockingListTitle(kind: DeleteKind, count: number): string {
  const noun = count > 1 ? CHILD_NOUN[kind].plur : CHILD_NOUN[kind].sing
  return `${noun.charAt(0).toUpperCase()}${noun.slice(1)} à supprimer d’abord :`
}

// --- Liens supprimés en CASCADE à la suppression d'un local (non bloquants) ---

export interface LocalCascadeLinks {
  di: number
  travaux: number
  documents: number
}

/**
 * Compte les liens d'un local retirés EN CASCADE à sa suppression (le local
 * lui-même n'est pas bloqué par eux) : demandes d'intervention, tâches de
 * travaux, documents rattachés. Sert à AVERTIR — les entités liées (DI, travaux,
 * documents) sont conservées, seuls les liens au local disparaissent.
 */
export async function fetchLocalCascadeLinks(
  localId: string,
  signal?: AbortSignal,
): Promise<LocalCascadeLinks> {
  const di = supabase
    .from('di_localisations')
    .select('local_id', { count: 'exact', head: true })
    .eq('local_id', localId)
  const travaux = supabase
    .from('travaux_taches')
    .select('local_id', { count: 'exact', head: true })
    .eq('local_id', localId)
  const documents = supabase
    .from('documents_locaux')
    .select('local_id', { count: 'exact', head: true })
    .eq('local_id', localId)
  const [r1, r2, r3] = await Promise.all([
    (signal ? di.abortSignal(signal) : di).throwOnError(),
    (signal ? travaux.abortSignal(signal) : travaux).throwOnError(),
    (signal ? documents.abortSignal(signal) : documents).throwOnError(),
  ])
  return {
    di: r1.count ?? 0,
    travaux: r2.count ?? 0,
    documents: r3.count ?? 0,
  }
}

/**
 * Phrase d'avertissement de détachement en cascade d'un local (liens retirés,
 * entités conservées). `null` si aucun lien → on garde l'avertissement par défaut.
 */
export function localCascadeWarning(links: LocalCascadeLinks): string | null {
  const parts: string[] = []
  if (links.di > 0)
    parts.push(
      `${String(links.di)} demande${links.di > 1 ? 's' : ''} d’intervention`,
    )
  if (links.travaux > 0)
    parts.push(
      `${String(links.travaux)} tâche${links.travaux > 1 ? 's' : ''} de travaux`,
    )
  if (links.documents > 0)
    parts.push(
      `${String(links.documents)} document${links.documents > 1 ? 's' : ''}`,
    )
  if (parts.length === 0) return null
  return `Ce local est référencé par ${listeFr(parts)} : ces liens seront retirés (les éléments eux-mêmes sont conservés).`
}
