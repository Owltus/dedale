import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { writeErrorMessage } from '@/lib/erreurs'
import { formatDateAvecSemaineIso } from '@/lib/date'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { FormDialog } from '@/components/common/form-dialog'
import { InfoNote } from '@/components/common/info-note'
import { TextField } from '@/components/common/fields/text-field'
import { PasswordField } from '@/components/common/fields/password-field'
import { useConnexionStayntouch } from '../mutations'
import type { ConnexionStayntouch } from '../queries'

/** Adresse de StayNTouch une fois connecté : …stayntouch.com/staff/h/<uuid de l'hôtel>. */
const ADRESSE_HOTEL =
  /^https:\/\/app\.[a-z0-9-]+\.stayntouch\.com\/staff\/h\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

const schema = (motDePasseConnu: boolean) =>
  z
    .object({
      adresse: z
        .string()
        .trim()
        .regex(
          ADRESSE_HOTEL,
          'Colle l’adresse de StayNTouch une fois connecté (https://app.….stayntouch.com/staff/h/…).',
        ),
      // `.trim()` AVANT le contrôle d'e-mail (Zod 4 contrôle dans l'ordre), comme utilisateurs/schemas.
      identifiant: z
        .string()
        .trim()
        .max(200)
        .pipe(z.email('L’identifiant StayNTouch est une adresse e-mail.')),
      motDePasse: z.string().max(200),
    })
    .refine((v) => motDePasseConnu || v.motDePasse !== '', {
      path: ['motDePasse'],
      message: 'Le mot de passe StayNTouch est obligatoire.',
    })
type Valeurs = z.infer<ReturnType<typeof schema>>

const LIBELLE_ETAT: Record<string, string> = {
  jamais_connecte: 'Pas encore connecté',
  ok: 'Connecté',
  code_requis: 'StayNTouch demande un code',
  pause: 'Lecture en pause',
  erreur: 'Connexion perdue',
}

interface ConnexionStayntouchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  siteId: string
  siteNom: string
  /** Connexion déjà réglée pour ce site, ou null. */
  connexion: ConnexionStayntouch | null
}

/**
 * « Connexion StayNTouch — <site> » : quel hôtel StayNTouch est relié à ce site,
 * avec quel compte, et son état. StayNTouch n'est que LU (état des chambres).
 * Identifiant et mot de passe partent dans le coffre chiffré du serveur ; ils ne
 * sont JAMAIS réaffichés (mot de passe vide = on garde celui enregistré).
 * Enregistrer ne contacte pas StayNTouch : la connexion se lance ensuite, une
 * seule fois, avec « Se connecter ».
 */
export function ConnexionStayntouchDialog({
  open,
  onOpenChange,
  siteId,
  siteNom,
  connexion,
}: ConnexionStayntouchDialogProps) {
  const { enregistrer, connecter } = useConnexionStayntouch()
  const motDePasseConnu = connexion?.identifiants_enregistres ?? false
  const form = useForm<Valeurs>({
    resolver: zodResolver(schema(motDePasseConnu)),
    defaultValues: { adresse: '', identifiant: '', motDePasse: '' },
  })

  const soumettre = async (v: Valeurs) => {
    try {
      const r = await enregistrer.mutateAsync({ siteId, ...v })
      toast.success(r.message)
      onOpenChange(false)
    } catch (e) {
      toast.error(writeErrorMessage(e))
    }
  }

  const lancer = async () => {
    try {
      const r = await connecter.mutateAsync(siteId)
      if (r.etat === 'ok') toast.success(r.message)
      else toast.error(r.message)
      onOpenChange(false)
    } catch (e) {
      toast.error(writeErrorMessage(e))
    }
  }

  const peutConnecter =
    !!connexion &&
    connexion.identifiants_enregistres &&
    (connexion.etat === 'jamais_connecte' || connexion.etat === 'erreur')

  return (
    <Form {...form}>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={`Connexion StayNTouch — ${siteNom}`}
        description="L’hôtel StayNTouch dont Dédale lit l’état des chambres (libre, occupée, recouche, pickup…), et le compte qui sert à s’y connecter. Rien n’est jamais modifié dans StayNTouch."
        onSubmit={() => void form.handleSubmit(soumettre)()}
        submitLabel="Enregistrer"
        pendingLabel="Enregistrement…"
        pending={form.formState.isSubmitting}
        size="lg"
      >
        {connexion && (
          <InfoNote>
            <span className="block font-medium">
              {LIBELLE_ETAT[connexion.etat] ?? connexion.etat}
              {connexion.compte_masque
                ? ` · compte ${connexion.compte_masque}`
                : ''}
            </span>
            {connexion.message && (
              <span className="block text-muted-foreground">
                {connexion.message}
              </span>
            )}
            {connexion.regle_le && (
              <span className="block text-muted-foreground">
                Réglée
                {connexion.regle_par_nom
                  ? ` par ${connexion.regle_par_nom}`
                  : ''}{' '}
                le {formatDateAvecSemaineIso(connexion.regle_le)}
              </span>
            )}
            {peutConnecter && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-2"
                disabled={connecter.isPending}
                onClick={() => void lancer()}
              >
                {connecter.isPending ? 'Connexion…' : 'Se connecter'}
              </Button>
            )}
          </InfoNote>
        )}
        <TextField
          control={form.control}
          name="adresse"
          label="Adresse de StayNTouch"
          required
          placeholder="https://app.eu1.stayntouch.com/staff/h/…"
          hint="Connecte-toi à StayNTouch dans ton navigateur et copie l’adresse de la page d’accueil."
          autoComplete="off"
        />
        <TextField
          control={form.control}
          name="identifiant"
          label="E-mail du compte StayNTouch"
          required
          autoComplete="off"
          hint={
            connexion?.compte_masque
              ? `Compte enregistré : ${connexion.compte_masque}. Ressaisis-le pour confirmer, ou saisis-en un autre.`
              : 'Le compte StayNTouch qui servira à lire l’état des chambres.'
          }
        />
        <PasswordField
          control={form.control}
          name="motDePasse"
          label="Mot de passe StayNTouch"
          required={!motDePasseConnu}
          autoComplete="new-password"
          hint={
            motDePasseConnu
              ? 'Laisse vide pour garder le mot de passe enregistré. Il n’est jamais réaffiché.'
              : 'Rangé chiffré sur le serveur. Il n’est jamais réaffiché.'
          }
        />
      </FormDialog>
    </Form>
  )
}
