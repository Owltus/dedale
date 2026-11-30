// Synthèse des équipements par lieu, pour le connecteur Claude (outil `synthese`).
//
// Même logique que la vue « Localisations » du front
// (src/features/localisations/synthese.ts) : pour chaque bâtiment et niveau,
// combien d'équipements de chaque flotte, et quels locaux n'en ont aucun.
// Fonctions PURES : la lecture est faite par l'outil. Les deux implémentations
// doivent rester d'accord (voir synthese.test.ts côté Deno, synthese.test.ts côté front).

export interface LocalLigne {
  id: string
  nom: string
  niveau: { id: string; nom: string; batiment: { id: string; nom: string } }
}

export interface EquipementLigne {
  local_id: string | null
  flotte: string
}

export interface CompteFlotte {
  flotte: string
  nb: number
}

export interface Totaux {
  locaux: number
  equipements: number
  sans_equipement: number
  flottes: CompteFlotte[]
}

export interface NiveauSynthese extends Totaux {
  nom: string
  /** Noms des locaux vides (le connecteur en montre une partie). */
  sans_equipement_noms: string[]
}

export interface BatimentSynthese extends Totaux {
  nom: string
  niveaux: NiveauSynthese[]
}

const cle = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Le plus nombreux d'abord, puis par nom. */
export function compterFlottes(flottes: readonly string[]): CompteFlotte[] {
  const compte = new Map<string, number>()
  for (const f of flottes) compte.set(f, (compte.get(f) ?? 0) + 1)
  return [...compte.entries()]
    .map(([flotte, nb]) => ({ flotte, nb }))
    .sort((a, b) => b.nb - a.nb || a.flotte.localeCompare(b.flotte, 'fr'))
}

/** Totaux d'un ensemble de locaux, à partir de leur liste de flottes par local. */
function totaux(parLocal: { flottes: string[] }[]): Totaux {
  const toutes = parLocal.flatMap((l) => l.flottes)
  return {
    locaux: parLocal.length,
    equipements: toutes.length,
    sans_equipement: parLocal.filter((l) => l.flottes.length === 0).length,
    flottes: compterFlottes(toutes),
  }
}

/**
 * Construit la synthèse : bâtiments (dans l'ordre reçu), chacun avec ses niveaux
 * (ordre de première apparition). Un équipement sans local est ignoré.
 */
export function synthesePar(locaux: LocalLigne[], equipements: EquipementLigne[]): BatimentSynthese[] {
  const parLocal = new Map<string, string[]>()
  for (const e of equipements) {
    if (e.local_id === null) continue
    parLocal.set(e.local_id, [...(parLocal.get(e.local_id) ?? []), e.flotte])
  }
  const batiments = new Map<
    string,
    { nom: string; niveaux: Map<string, { nom: string; locaux: { nom: string; flottes: string[] }[] }> }
  >()
  for (const l of locaux) {
    const b = batiments.get(l.niveau.batiment.id) ?? { nom: l.niveau.batiment.nom, niveaux: new Map() }
    const n = b.niveaux.get(l.niveau.id) ?? { nom: l.niveau.nom, locaux: [] }
    n.locaux.push({ nom: l.nom, flottes: parLocal.get(l.id) ?? [] })
    b.niveaux.set(l.niveau.id, n)
    batiments.set(l.niveau.batiment.id, b)
  }
  return [...batiments.values()].map((b) => {
    const niveaux = [...b.niveaux.values()].map((n) => ({
      nom: n.nom,
      ...totaux(n.locaux),
      sans_equipement_noms: n.locaux.filter((l) => l.flottes.length === 0).map((l) => l.nom),
    }))
    const tousLocaux = [...b.niveaux.values()].flatMap((n) => n.locaux)
    return { nom: b.nom, ...totaux(tousLocaux), niveaux }
  })
}

/** Filtre un bâtiment ou un niveau par un fragment de nom (sans accents ni casse). */
export function correspond(nom: string, filtre: string | undefined): boolean {
  if (filtre === undefined || filtre.trim() === '') return true
  return cle(nom).includes(cle(filtre.trim()))
}
