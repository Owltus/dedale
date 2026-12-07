import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { lienLocalisations } from '../lien-lieu'
import { useLienLieu } from '../use-lien-lieu'

/**
 * Lieu CLIQUABLE : son chemin court (« Bât. A / RDC / Hall »), qui ouvre la
 * fiche du lieu dans l'arbre des localisations
 * (`/localisations/<bâtiment>/<niveau>/<lieu>`). Brique partagée par les
 * fiches qui citent un lieu (DI, travaux, événement, équipement).
 *
 * Repli TEXTE (`texte`, ou « — ») tant que l'adresse n'est pas calculée, et
 * quand le lieu n'est pas visible : supprimé, ou hors des sites de la personne
 * (la RLS le masque — résultat vide, pas erreur).
 */
export function LienLieu({
  localId,
  texte,
  className,
}: {
  /** Lieu à ouvrir ; `null` → repli texte direct. */
  localId: string | null
  /** Texte de repli (nom figé du lieu, connu de l'appelant). */
  texte?: string | null
  /** Mise en forme ajoutée par l'appelant (ex. chambre en pickup, en orange). */
  className?: string
}) {
  const { segs, lieu } = useLienLieu(localId)
  if (!segs || !lieu)
    return className ? (
      <span className={className}>{texte ?? '—'}</span>
    ) : (
      <>{texte ?? '—'}</>
    )
  return (
    <Link
      {...lienLocalisations(segs)}
      className={cn(
        'text-primary underline-offset-4 hover:underline',
        className,
      )}
    >
      {lieu.chemin_court ?? lieu.nom}
    </Link>
  )
}
