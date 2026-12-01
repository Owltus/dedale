/**
 * Chemin complet d'une catégorie : la racine, puis la sous-catégorie, etc.
 *
 * Sert à construire l'URL d'un modèle : un modèle se range dans une sous-catégorie
 * (193), donc son chemin est `[racine, sous-catégorie]`. Une URL qui ne contiendrait
 * que la sous-catégorie ne se résout plus (la descente part de la racine) et la fiche
 * ne s'ouvre pas.
 */
export function cheminCategorie<
  T extends { id: string; parent_id: string | null },
>(categories: readonly T[], categorieId: string): T[] {
  const chemin: T[] = []
  let courant = categories.find((c) => c.id === categorieId)
  while (courant) {
    chemin.unshift(courant)
    const parentId: string | null = courant.parent_id
    courant =
      parentId === null ? undefined : categories.find((c) => c.id === parentId)
  }
  return chemin
}
