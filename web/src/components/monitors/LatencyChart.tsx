import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatDateTime } from '@/lib/format'
import type { CheckResult } from '@/types'

interface ChartPoint {
  timestamp: string
  label: string
  latency: number
  statusCode: number
  isUp: boolean
  errorMessage: string
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ChartPoint }> }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs shadow-lg">
      <p className="font-medium text-slate-900">{formatDateTime(point.timestamp)}</p>
      <p className="mt-1 flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${point.isUp ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        <span className="font-semibold text-slate-800">
          {point.isUp ? 'UP' : 'DOWN'}
          {point.statusCode ? ` · ${point.statusCode}` : ''}
        </span>
        <span className="font-mono text-slate-600">{point.latency} ms</span>
      </p>
      {point.errorMessage && (
        <p className="mt-1 max-w-[220px] truncate text-rose-600" title={point.errorMessage}>
          {point.errorMessage}
        </p>
      )}
    </div>
  )
}

export function LatencyChart({ results }: { results: CheckResult[] }) {
  // Backend returns newest first; charts read left-to-right chronologically.
  const points: ChartPoint[] = [...results].reverse().map((result) => ({
    timestamp: result.checkedAt,
    label: formatDateTime(result.checkedAt).replace(/,\s*\d{4}$/, ''),
    latency: result.responseTimeMs,
    statusCode: result.statusCode,
    isUp: result.isUp,
    errorMessage: result.errorMessage,
  }))

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="latencyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
            unit="ms"
            width={64}
          />
          <Tooltip content={<ChartTooltip />} />
          <Area
            type="monotone"
            dataKey="latency"
            stroke="#4f46e5"
            strokeWidth={2}
            fill="url(#latencyFill)"
            isAnimationActive={false}
            dot={(props: { cx?: number; cy?: number; payload?: ChartPoint; index?: number }) => {
              const { cx, cy, payload, index } = props
              if (cx == null || cy == null || !payload) return <g key={index} />
              return (
                <circle
                  key={index}
                  cx={cx}
                  cy={cy}
                  r={points.length > 60 ? 2 : 3}
                  fill={payload.isUp ? '#10b981' : '#f43f5e'}
                  stroke="#fff"
                  strokeWidth={1.5}
                />
              )
            }}
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
