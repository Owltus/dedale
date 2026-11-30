import {
  libelleFlottes,
  locauxVides,
  parNiveau,
  totauxSynthese,
  type ResumeLocal,
} from '@/features/localisations/synthese'

/** Au-delà, la liste des locaux vides est résumée (« et N autres »). */
const VIDES_AFFICHES = 12

/**
 * Bandeau de synthèse au-dessus d'un bâtiment ou d'un niveau (option A) : le
 * total par flotte, les locaux sans équipement, et — au niveau bâtiment — le
 * contenu de chaque niveau. Lecture seule : tout vient de la base, rien n'est
 * saisi ici.
 */
export function SyntheseLieux({
  resumes,
  parNiveauVisible,
}: {
  /** Locaux du périmètre affiché (un bâtiment ou un niveau). */
  resumes: ResumeLocal[]
  /** Au niveau bâtiment : détailler chaque niveau. */
  parNiveauVisible: boolean
}) {
  if (resumes.length === 0) return null
  const totaux = totauxSynthese(resumes)
  const vides = locauxVides(resumes)
  const affiches = vides.slice(0, VIDES_AFFICHES)
  const reste = vides.length - affiches.length

  return (
    <section
      aria-label="Synthèse des équipements"
      className="mb-4 rounded-lg border bg-card p-4 text-sm"
    >
      <p className="font-medium text-foreground">
        {String(totaux.locaux)} local{totaux.locaux > 1 ? 'ux' : ''} ·{' '}
        {String(totaux.equipements)} équipement
        {totaux.equipements > 1 ? 's' : ''}
        {totaux.sansEquipement > 0 && (
          <span className="text-warning">
            {' '}
            · {String(totaux.sansEquipement)} sans équipement
          </span>
        )}
      </p>

      {totaux.flottes.length > 0 && (
        <p className="mt-2 text-muted-foreground">
          {libelleFlottes(totaux.flottes)}
        </p>
      )}

      {parNiveauVisible &&
        parNiveau(resumes).map((g) => {
          const t = totauxSynthese(g.resumes)
          return (
            <div key={g.niveauId} className="mt-3 border-t pt-3">
              <p className="font-medium">{g.niveauNom}</p>
              <p className="text-muted-foreground">
                {String(t.locaux)} local{t.locaux > 1 ? 'ux' : ''} ·{' '}
                {libelleFlottes(t.flottes)}
                {t.sansEquipement > 0 &&
                  ` · ${String(t.sansEquipement)} sans équipement`}
              </p>
            </div>
          )
        })}

      {vides.length > 0 && (
        <p className="mt-3 text-muted-foreground">
          <span className="font-medium text-foreground">
            Sans équipement :{' '}
          </span>
          {affiches.map((r) => r.local.nom).join(', ')}
          {reste > 0 && ` et ${String(reste)} autre${reste > 1 ? 's' : ''}`}
        </p>
      )}
    </section>
  )
}
