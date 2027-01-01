import { CircleDashed, PauseCircle, CheckCircle2, XCircle } from 'lucide-react'
import type { MonitorStatus } from '@/types'

const STATUS_STYLES: Record<
  MonitorStatus,
  { label: string; className: string; dot: string; Icon: typeof CheckCircle2 }
> = {
  UP: {
    label: 'UP',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    Icon: CheckCircle2,
  },
  DOWN: {
    label: 'DOWN',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    Icon: XCircle,
  },
  PAUSED: {
    label: 'PAUSED',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-400',
    Icon: PauseCircle,
  },
  PENDING: {
    label: 'PENDING',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
    Icon: CircleDashed,
  },
}

export function StatusBadge({
  status,
  size = 'md',
}: {
  status: MonitorStatus
  size?: 'sm' | 'md' | 'lg'
}) {
  const style = STATUS_STYLES[status]
  const Icon = style.Icon
  const iconSize = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  const padding = size === 'lg' ? 'px-3 py-1.5 text-sm' : size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide ring-1 ring-inset ${style.className} ${padding}`}
    >
      <Icon className={iconSize} aria-hidden="true" />
      {style.label}
    </span>
  )
}

export function StatusCodeBadge({ code }: { code?: number }) {
  if (code == null || code === 0) {
    return <span className="text-xs font-medium text-slate-400">—</span>
  }
  const healthy = code >= 200 && code < 300
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
        healthy
          ? 'bg-emerald-50 text-emerald-700'
          : code >= 400
            ? 'bg-rose-50 text-rose-700'
            : 'bg-amber-50 text-amber-700'
      }`}
    >
      {code}
    </span>
  )
}

export function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: 'bg-sky-50 text-sky-700 ring-sky-200',
    POST: 'bg-violet-50 text-violet-700 ring-violet-200',
    HEAD: 'bg-slate-100 text-slate-700 ring-slate-200',
  }
  return (
    <span
      className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-inset ${
        colors[method] ?? 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      {method}
    </span>
  )
}
