import clsx from 'clsx'
import { AdminCard } from '../../ui/AdminCard'

/**
 * Compact stat card for simple earnings summary.
 */
export function EarningsStatCard({ icon: Icon, label, amountFormatted, hint, className }) {
  return (
    <AdminCard className={clsx('p-4 ring-1 ring-admin-border/60', className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-admin-text-secondary">{label}</p>
          <p className="mt-2 font-heading text-xl font-semibold leading-tight text-admin-primary sm:text-2xl">{amountFormatted}</p>
          {hint ? <p className="mt-1.5 text-xs text-admin-text-secondary">{hint}</p> : null}
        </div>
        {Icon ? (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-admin-bg text-admin-primary ring-1 ring-admin-border/50">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        ) : null}
      </div>
    </AdminCard>
  )
}

export function EarningsStatStrip({ cards }) {
  const formatRs = (n) => `Rs ${Number(n || 0).toLocaleString('en-IN')}`

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {(cards || []).map((c) => (
        <EarningsStatCard
          key={c.key}
          icon={c.icon}
          label={c.label}
          amountFormatted={formatRs(c.amount)}
          hint={c.hint}
        />
      ))}
    </div>
  )
}
