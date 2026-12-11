import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  inventoryCreateSchema,
  type InventoryResponse,
} from '@workspace/domain/schemas/inventory'
import { Button } from '@workspace/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog'
import { Field, FieldLabel } from '@workspace/ui/components/field'
import { Input } from '@workspace/ui/components/input'
import { Textarea } from '@workspace/ui/components/textarea'
import { FormErrorAlert } from '../../../components/feedback/form-error-alert'
import { resolveApiError } from '../../../lib/api-feedback'
import { useCreateInventory, useDeleteInventory, useUpdateInventory } from '../hooks/use-inventory'

export type InventoryPoolAction =
  | { type: 'create' }
  | { type: 'edit' | 'delete'; pool: InventoryResponse }

interface InventoryPoolDialogProps {
  action: InventoryPoolAction | null
  onClose: () => void
  onCreated?: (pool: InventoryResponse) => void
  onDeleted?: (id: string) => void
}

export function InventoryPoolDialog({ action, onClose, ...callbacks }: InventoryPoolDialogProps) {
  return (
    <Dialog open={action !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      {action && (
        <InventoryPoolForm
          key={action.type === 'create' ? 'create' : `${action.type}-${action.pool.id}`}
          action={action}
          onClose={onClose}
          {...callbacks}
        />
      )}
    </Dialog>
  )
}

function InventoryPoolForm({
  action,
  onClose,
  onCreated,
  onDeleted,
}: Omit<InventoryPoolDialogProps, 'action'> & { action: InventoryPoolAction }) {
  const { t } = useTranslation('admin')
  const pool = action.type === 'create' ? undefined : action.pool
  const deleting = action.type === 'delete'
  const [name, setName] = useState(pool?.name ?? '')
  const [description, setDescription] = useState(pool?.description ?? '')
  const [error, setError] = useState<string | null>(null)
  const create = useCreateInventory()
  const update = useUpdateInventory()
  const remove = useDeleteInventory()
  const pending = create.isPending || update.isPending || remove.isPending
  const title = deleting
    ? t('inventoryModule.deletePool')
    : pool ? t('inventoryModule.editPool') : t('inventoryModule.createPool')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError(null)
    try {
      if (action.type === 'delete') {
        await remove.mutateAsync(action.pool.id)
        onDeleted?.(action.pool.id)
      } else {
        const result = inventoryCreateSchema.safeParse({
          name,
          description: description.trim() || null,
        })
        if (!result.success) {
          setError(t('inventoryModule.invalidPoolName'))
          return
        }
        if (action.type === 'edit') {
          const payload = {
            ...(result.data.name !== action.pool.name ? { name: result.data.name } : {}),
            ...(result.data.description !== action.pool.description ? { description: result.data.description } : {}),
          }
          await update.mutateAsync({ id: action.pool.id, payload })
        } else {
          const created = await create.mutateAsync(result.data)
          onCreated?.(created)
        }
      }
      onClose()
    } catch (err) {
      setError(resolveApiError(err).message)
    }
  }

  return (
    <DialogContent role={deleting ? 'alertdialog' : 'dialog'} showCloseButton={false}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {deleting
            ? t('inventoryModule.deletePoolDescription', { name: pool?.name })
            : t('inventoryModule.poolDescriptionHint')}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        {!deleting && (
          <>
            <Field>
              <FieldLabel htmlFor="inventory-name">{t('inventoryModule.poolName')}</FieldLabel>
              <Input id="inventory-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={255} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="inventory-description">{t('inventoryModule.poolDescription')}</FieldLabel>
              <Textarea id="inventory-description" value={description} onChange={(event) => setDescription(event.target.value)} />
            </Field>
          </>
        )}
        <FormErrorAlert clientError={error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant={deleting ? 'destructive' : 'default'} disabled={pending}>
            {deleting ? title : t('inventoryModule.savePool')}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
