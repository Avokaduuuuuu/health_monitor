import { useState, type FormEvent } from 'react'
import { Link2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import type { Monitor } from '@/types'

export function TrackMonitorModal({
  open,
  onClose,
  onTrack,
}: {
  open: boolean
  onClose: () => void
  onTrack: (monitor: Monitor) => void
}) {
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  const numericId = Number(id)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setError('Enter a valid positive monitor ID.')
      return
    }
    setError(null)
    onTrack({
      id: numericId,
      name: name.trim() || `Monitor #${numericId}`,
      url: url.trim(),
      method: 'GET',
      intervalSeconds: 60,
      timeoutSeconds: 10,
      isActive: true,
      status: 'PENDING',
    })
    setId('')
    setName('')
    setUrl('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Track an existing monitor"
      description="Load check results for a monitor ID that already exists in the backend database."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="track-id" className="block text-xs font-semibold text-slate-700">
            Monitor ID <span className="text-rose-500">*</span>
          </label>
          <input
            id="track-id"
            type="number"
            min={1}
            value={id}
            onChange={(event) => setId(event.target.value)}
            placeholder="e.g. 1"
            className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
              error ? 'border-rose-300' : 'border-slate-200'
            }`}
          />
          {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
        <div>
          <label htmlFor="track-name" className="block text-xs font-semibold text-slate-700">
            Display name <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="track-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="My Production API"
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <div>
          <label htmlFor="track-url" className="block text-xs font-semibold text-slate-700">
            URL <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="track-url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://api.example.com/health"
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
          Useful for testing monitors inserted directly into MySQL. The backend verifies ownership
          via your JWT before returning results.
        </p>
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Link2 className="h-4 w-4" />
            Track monitor
          </button>
        </div>
      </form>
    </Modal>
  )
}
