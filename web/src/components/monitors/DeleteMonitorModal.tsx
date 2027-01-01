import { AlertTriangle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/States'
import type { Monitor } from '@/types'

export function DeleteMonitorModal({
  monitor,
  onClose,
  onConfirm,
  isPending,
}: {
  monitor: Monitor | null
  onClose: () => void
  onConfirm: () => void
  isPending: boolean
}) {
  return (
    <Modal
      open={Boolean(monitor)}
      onClose={onClose}
      title="Delete monitor?"
      size="md"
    >
      {monitor && (
        <div>
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div className="text-sm text-rose-800">
              <p className="font-semibold">{monitor.name}</p>
              <p className="mt-1 text-rose-700">
                {monitor.url || `Monitor #${monitor.id}`} will be removed from your list. This action
                cannot be undone.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isPending}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
            >
              {isPending && <Spinner className="h-4 w-4" />}
              Delete monitor
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
