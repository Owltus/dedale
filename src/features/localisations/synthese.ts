/**
 * Synthèse factuelle des équipements dans les lieux (option A, 30/11/2026) :
 * pour un bâtiment ou un niveau, combien de chaque flotte (sous-catégorie du
 * parc) se trouve dans chaque local, et quels locaux n'en ont aucun.
 *
 * Fonctions PURES (aucune lecture) : les données arrivent des requêtes
 * (`localisationsQueries.arbre` pour les lieux, `equipementsQueries.synthese`
 * pour les équipements). La même logique est reprise côté connecteur Claude
 * (supabase/functions/mcp/synthese.ts) : garder les deux en accord.
 */

/** Un local, avec le niveau et le bâtiment où il se trouve. */
export interface LocalSynthese {
  id: string
  nom: string
  niveauId: string
  niveauNom: string
  batimentId: string
  batimentNom: string
}

/** Un équipement, réduit à ce qui compte pour la synthèse. */
export interface EquipementSynthese {
  localId: string | null
  /** Flotte = sous-catégorie de parc de l'équipement. */
  flotte: string
}

/** Nombre d'équipements d'une flotte. */
export interface CompteFlotte {
  flotte: string
  nb: number
}

/** Le contenu d'un local : ses équipements, par flotte. */
export interface ResumeLocal {
  local: LocalSynthese
  total: number
  flottes: CompteFlotte[]
}

/** Tri stable et lisible : le plus nombreux d'abord, puis par nom. */
export function compterFlottes(flottes: readonly string[]): CompteFlotte[] {
  const compte = new Map<string, number>()
  for (const f of flottes) compte.set(f, (compte.get(f) ?? 0) + 1)
  return [...compte.entries()]
    .map(([flotte, nb]) => ({ flotte, nb }))
    .sort((a, b) => b.nb - a.nb || a.flotte.localeCompare(b.flotte, 'fr'))
}

/**
 * Résume chaque local : combien d'équipements il porte, et de quelles flottes.
 * Un équipement sans local (ne devrait pas exister) est ignoré ici.
 */
export function resumerLocaux(
  locaux: readonly LocalSynthese[],
  equipements: readonly EquipementSynthese[],
): ResumeLocal[] {
  const parLocal = new Map<string, string[]>()
  for (const e of equipements) {
    if (e.localId === null) continue
    const liste = parLocal.get(e.localId) ?? []
    liste.push(e.flotte)
    parLocal.set(e.localId, liste)
  }
  return locaux.map((local) => {
    const flottes = parLocal.get(local.id) ?? []
    return { local, total: flottes.length, flottes: compterFlottes(flottes) }
  })
}

/** Locaux sans aucun équipement, dans l'ordre reçu. */
export function locauxVides(resumes: readonly ResumeLocal[]): ResumeLocal[] {
  return resumes.filter((r) => r.total === 0)
}

/** Totaux d'un ensemble de locaux (bâtiment, niveau ou site). */
export interface TotauxSynthese {
  locaux: number
  equipements: number
  sansEquipement: number
  flottes: CompteFlotte[]
}

export function totauxSynthese(
  resumes: readonly ResumeLocal[],
): TotauxSynthese {
  const flottes = resumes.flatMap((r) =>
    r.flottes.flatMap((f) => Array.from({ length: f.nb }, () => f.flotte)),
  )
  return {
    locaux: resumes.length,
    equipements: resumes.reduce((s, r) => s + r.total, 0),
    sansEquipement: resumes.filter((r) => r.total === 0).length,
    flottes: compterFlottes(flottes),
  }
}

/** Regroupe les résumés par niveau, dans l'ordre de première apparition. */
export function parNiveau(
  resumes: readonly ResumeLocal[],
): { niveauId: string; niveauNom: string; resumes: ResumeLocal[] }[] {
  const groupes = new Map<
    string,
    { niveauId: string; niveauNom: string; resumes: ResumeLocal[] }
  >()
  for (const r of resumes) {
    const g = groupes.get(r.local.niveauId) ?? {
      niveauId: r.local.niveauId,
      niveauNom: r.local.niveauNom,
      resumes: [],
    }
    g.resumes.push(r)
    groupes.set(r.local.niveauId, g)
  }
  return [...groupes.values()]
}

/** Libellé court d'un contenu : « 3 Détecteur incendie · 1 Extincteur ». */
export function libelleFlottes(flottes: readonly CompteFlotte[]): string {
  if (flottes.length === 0) return 'aucun équipement'
  return flottes.map((f) => `${String(f.nb)} ${f.flotte}`).join(' · ')
}

/** Forme de l'arbre du site (`localisationsQueries.arbre`). */
export interface ArbreSite {
  batiments: { id: string; nom: string }[]
  niveaux: { id: string; nom: string; batiment_id: string }[]
  locaux: { id: string; nom: string; niveau_id: string }[]
}

/** Aplatit l'arbre en locaux qui connaissent leur niveau et leur bâtiment. */
export function lieuxDepuisArbre(arbre: ArbreSite): LocalSynthese[] {
  const batiments = new Map(arbre.batiments.map((b) => [b.id, b.nom]))
  const niveaux = new Map(arbre.niveaux.map((n) => [n.id, n]))
  const lieux: LocalSynthese[] = []
  for (const l of arbre.locaux) {
    const niveau = niveaux.get(l.niveau_id)
    if (!niveau) continue
    lieux.push({
      id: l.id,
      nom: l.nom,
      niveauId: niveau.id,
      niveauNom: niveau.nom,
      batimentId: niveau.batiment_id,
      batimentNom: batiments.get(niveau.batiment_id) ?? '',
    })
  }
  return lieux
}
