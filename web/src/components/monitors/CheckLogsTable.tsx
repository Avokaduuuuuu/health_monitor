import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { StatusCodeBadge } from '@/components/ui/StatusBadge'
import { formatDateTime, formatLatency } from '@/lib/format'
import type { CheckResult } from '@/types'

const PAGE_SIZE = 10

export function CheckLogsTable({ results }: { results: CheckResult[] }) {
  const [page, setPage] = useState(0)
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE))

  useEffect(() => {
    if (page >= pageCount) setPage(pageCount - 1)
  }, [page, pageCount])

  const start = page * PAGE_SIZE
  const visible = results.slice(start, start + PAGE_SIZE)

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Checked at</th>
              <th className="px-4 py-3">Status code</th>
              <th className="px-4 py-3">Response time</th>
              <th className="px-4 py-3">Result</th>
              <th className="px-5 py-3">Error message</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((result, idx) => (
              <tr key={result.id ?? `${result.checkedAt}-${idx}`} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">
                  {formatDateTime(result.checkedAt)}
                </td>
                <td className="px-4 py-3">
                  <StatusCodeBadge code={result.statusCode} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-700">
                  {formatLatency(result.responseTimeMs)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                      result.isUp
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                        : 'bg-rose-50 text-rose-700 ring-rose-200'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        result.isUp ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    {result.isUp ? 'UP' : 'DOWN'}
                  </span>
                </td>
                <td className="max-w-[320px] px-5 py-3">
                  {result.errorMessage ? (
                    <span
                      className="block truncate font-mono text-xs text-rose-600"
                      title={result.errorMessage}
                    >
                      {result.errorMessage}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {results.length > PAGE_SIZE && (
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>
            Showing {start + 1}–{Math.min(start + PAGE_SIZE, results.length)} of {results.length}{' '}
            checks
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 px-2 font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="px-2 font-medium text-slate-600">
              {page + 1} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={page >= pageCount - 1}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 px-2 font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
