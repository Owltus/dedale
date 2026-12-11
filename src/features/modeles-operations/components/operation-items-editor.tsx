import { IconeVignette } from '@/components/common/row-media-icon'
import { useQuery } from '@tanstack/react-query'
import { ListChecks, Pencil, Plus, Trash2 } from 'lucide-react'
import { modelesOperationsQueries } from '../queries'
import type { ModeleOperation } from '../queries'
import { useDeleteOperationItem } from '../mutations'
import { OperationItemFormDialog } from './operation-item-form-dialog'
import { useEntityDialog } from '@/hooks/use-entity-dialog'
import { useConfirmDelete } from '@/hooks/use-confirm-delete'
import { MiniatureThumb } from '@/features/miniatures/components/miniature-thumb'
import { useMiniatureUrls } from '@/features/miniatures/use-miniature-urls'
import { EmptyState } from '@/components/common/empty-state'
import { QueryState } from '@/components/common/query-state'
import { ListRowSkeletons } from '@/components/common/list-row-skeletons'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { ListRow } from '@/components/common/list-row'
import { OperationListRow } from '@/components/common/operation-list-row'
import { TooltipIconButton } from '@/components/common/tooltip-icon-button'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { listStack } from '@/lib/responsive'
import type { Database } from '@/lib/database.types'

type OperationItem =
  Database['public']['Tables']['modeles_operations_items']['Row']

interface OperationItemsEditorProps {
  modele: ModeleOperation
  canManage: boolean
}

/** Détail d'un modèle d’opération : la liste ordonnée de ses opérations + leur CRUD. */
export function OperationItemsEditor({
  modele,
  canManage,
}: OperationItemsEditorProps) {
  const query = useQuery(modelesOperationsQueries.items(modele.id))
  const { urlOf, refresh: refreshMiniatures } = useMiniatureUrls()
  const del = useDeleteOperationItem()
  const dialog = useEntityDialog<OperationItem>()
  const suppression = useConfirmDelete<OperationItem>({
    onDelete: (item) => del.mutateAsync(item.id),
    successMessage: 'Opération supprimée',
  })

  const items = query.data ?? []
  const nextOrdre =
    items.reduce((max, item) => Math.max(max, item.ordre), 0) + 1

  return (
    <div className="flex flex-col gap-4">
      {/* En-tête : carte du modèle (image + nom + description), comme le détail
          d'un modèle d'équipement ou d'une gamme. Les actions modèle (Modifier /
          Copier) vivent dans la barre d'onglet. */}
      <ListRow
        media={
          <MiniatureThumb
            url={urlOf(modele.miniature_id)}
            fallback={<IconeVignette icon={ListChecks} />}
            alt=""
            onError={refreshMiniatures}
            className="size-full rounded-none"
          />
        }
        title={modele.nom}
        subtitle={
          modele.description?.trim() ? modele.description.trim() : undefined
        }
        badges={
          <Badge variant={modele.site_id === null ? 'secondary' : 'outline'}>
            {modele.site_id === null ? 'Commun' : 'Site'}
          </Badge>
        }
      />

      {/* Section Opérations : liste + ajout via modal (calque de la section
          Caractéristiques du détail d'un modèle d'équipement). */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <ListChecks className="size-4 text-muted-foreground" />
          Opérations
        </h3>
        {canManage && (
          <TooltipIconButton
            icon={<Plus />}
            label="Ajouter une opération"
            onClick={dialog.openCreate}
          />
        )}
      </div>

      <QueryState
        query={query}
        pending={<ListRowSkeletons size="fine" count={3} />}
        empty={
          <EmptyState
            icon={Plus}
            title="Aucune opération"
            description={
              canManage
                ? 'Ajoute les opérations qui composeront ce modèle d’opération.'
                : 'Ce modèle d’opération ne contient aucune opération.'
            }
          />
        }
      >
        {(rows) => (
          <div className={listStack}>
            {rows.map((item) => (
              <OperationListRow
                key={item.id}
                nom={item.nom}
                description={item.description}
                typeLibelle={item.types_operations.libelle}
                necessiteSeuils={item.types_operations.necessite_seuils}
                seuilMin={item.seuil_minimum}
                seuilMax={item.seuil_maximum}
                uniteSymbole={item.unites?.symbole}
                actions={
                  canManage ? (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => dialog.openEdit(item)}
                        aria-label="Modifier l’opération"
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => suppression.demander(item)}
                        aria-label="Supprimer l’opération"
                      >
                        <Trash2 />
                      </Button>
                    </>
                  ) : undefined
                }
              />
            ))}
          </div>
        )}
      </QueryState>

      {canManage && (
        <OperationItemFormDialog
          // Discriminant `open` : le dialog reste monté, donc on force un
          // remontage à chaque ouverture pour relire les valeurs initiales (nom,
          // type, et surtout `defaultOrdre`/nextOrdre frais) — sinon ajouter
          // plusieurs opérations à la suite réaffiche la saisie + un ordre périmé.
          key={dialog.dialogKey}
          open={dialog.open}
          onOpenChange={dialog.onOpenChange}
          modeleId={modele.id}
          item={dialog.entity}
          defaultOrdre={nextOrdre}
        />
      )}

      <ConfirmDialog
        {...suppression.dialogProps}
        title="Supprimer l’opération ?"
        description={
          suppression.toDelete
            ? `« ${suppression.toDelete.nom} » sera retirée du modèle d’opération.`
            : undefined
        }
        confirmLabel="Supprimer"
        destructive
      />
    </div>
  )
}
