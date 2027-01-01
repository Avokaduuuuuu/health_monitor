import type { ReactNode } from 'react'
import { Activity, ShieldCheck } from 'lucide-react'

export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="auth-grid flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/25">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Health Monitor</h1>
          <p className="mt-1 text-sm text-slate-500">Keep your APIs healthy and visible.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {children}
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Authenticated with JWT · Scoped to your account
        </p>
      </div>
    </div>
  )
}
