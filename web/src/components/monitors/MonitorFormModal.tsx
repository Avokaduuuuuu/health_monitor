import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/States'
import type { Monitor, MonitorFormValues } from '@/types'

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname)
  } catch {
    return false
  }
}

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Keep the name under 100 characters'),
  url: z
    .string()
    .trim()
    .min(1, 'URL is required')
    .refine(isHttpUrl, 'Enter a valid http:// or https:// URL'),
  method: z.enum(['GET', 'POST', 'HEAD']),
  intervalSeconds: z.coerce
    .number({ invalid_type_error: 'Enter a number' })
    .int('Must be a whole number')
    .min(1, 'At least 1 second')
    .max(86400, 'Maximum 24 hours'),
  timeoutSeconds: z.coerce
    .number({ invalid_type_error: 'Enter a number' })
    .int('Must be a whole number')
    .min(1, 'At least 1 second')
    .max(300, 'Maximum 300 seconds'),
  isActive: z.boolean(),
})

const INTERVAL_PRESETS = [
  { label: '30s', value: 30 },
  { label: '1m', value: 60 },
  { label: '5m', value: 300 },
  { label: '15m', value: 900 },
]

const DEFAULT_VALUES: MonitorFormValues = {
  name: '',
  url: '',
  method: 'GET',
  intervalSeconds: 60,
  timeoutSeconds: 10,
  isActive: true,
}

export function MonitorFormModal({
  open,
  onClose,
  monitor,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  monitor?: Monitor | null
  onSubmit: (values: MonitorFormValues) => Promise<void>
}) {
  const isEdit = Boolean(monitor)
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MonitorFormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  })

  useEffect(() => {
    if (open) {
      reset(
        monitor
          ? {
              name: monitor.name,
              url: monitor.url,
              method: monitor.method,
              intervalSeconds: monitor.intervalSeconds || 60,
              timeoutSeconds: monitor.timeoutSeconds || 10,
              isActive: monitor.isActive,
            }
          : DEFAULT_VALUES,
      )
    }
  }, [open, monitor, reset])

  const interval = watch('intervalSeconds')
  const isActive = watch('isActive')

  const submit = handleSubmit(async (values) => {
    await onSubmit(values)
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit monitor' : 'Create monitor'}
      description={
        isEdit
          ? 'Update the configuration for this endpoint.'
          : 'Add an HTTP/HTTPS endpoint to monitor its uptime and latency.'
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="monitor-name" className="block text-xs font-semibold text-slate-700">
            Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="monitor-name"
            placeholder="Production API"
            {...register('name')}
            className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
              errors.name ? 'border-rose-300' : 'border-slate-200'
            }`}
          />
          {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="monitor-url" className="block text-xs font-semibold text-slate-700">
            Endpoint URL <span className="text-rose-500">*</span>
          </label>
          <input
            id="monitor-url"
            type="url"
            placeholder="https://api.example.com/health"
            {...register('url')}
            className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
              errors.url ? 'border-rose-300' : 'border-slate-200'
            }`}
          />
          {errors.url && <p className="mt-1 text-xs text-rose-600">{errors.url.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="monitor-method" className="block text-xs font-semibold text-slate-700">
              Method
            </label>
            <select
              id="monitor-method"
              {...register('method')}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm font-medium text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="HEAD">HEAD</option>
            </select>
            {errors.method && <p className="mt-1 text-xs text-rose-600">{errors.method.message}</p>}
          </div>

          <div>
            <label htmlFor="monitor-interval" className="block text-xs font-semibold text-slate-700">
              Interval (sec)
            </label>
            <input
              id="monitor-interval"
              type="number"
              min={1}
              {...register('intervalSeconds')}
              className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
                errors.intervalSeconds ? 'border-rose-300' : 'border-slate-200'
              }`}
            />
            {errors.intervalSeconds && (
              <p className="mt-1 text-xs text-rose-600">{errors.intervalSeconds.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="monitor-timeout" className="block text-xs font-semibold text-slate-700">
              Timeout (sec)
            </label>
            <input
              id="monitor-timeout"
              type="number"
              min={1}
              {...register('timeoutSeconds')}
              className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
                errors.timeoutSeconds ? 'border-rose-300' : 'border-slate-200'
              }`}
            />
            {errors.timeoutSeconds && (
              <p className="mt-1 text-xs text-rose-600">{errors.timeoutSeconds.message}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-slate-400">Quick interval:</span>
          {INTERVAL_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setValue('intervalSeconds', preset.value, { shouldValidate: true })}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                Number(interval) === preset.value
                  ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-3">
          <div>
            <p className="text-sm font-medium text-slate-800">Active monitoring</p>
            <p className="text-xs text-slate-500">
              Paused monitors are skipped by the background scheduler.
            </p>
          </div>
          <input type="checkbox" {...register('isActive')} className="sr-only" />
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
              isActive ? 'bg-indigo-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition ${
                isActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </label>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {isSubmitting && <Spinner className="h-4 w-4" />}
            {isEdit ? 'Save changes' : 'Create monitor'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
