import { AdminBadge } from '../../ui/AdminBadge'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'

function statusTone(s) {
  return s === 'completed' ? 'success' : 'gold'
}

function formatDate(d) {
  try {
    return new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { dateStyle: 'medium' })
  } catch {
    return String(d)
  }
}

export function EarningsRecentList({ rows }) {
  const list = rows || []

  return (
    <AdminCard className="p-4 sm:p-5">
      <AdminCardHeader title="Recent activity" subtitle="Latest order-linked movements (demo)." />
      {list.length === 0 ? (
        <p className="mt-6 text-center text-sm text-admin-text-secondary">No transactions yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-admin-border/60">
          {list.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm first:pt-0">
              <span className="min-w-0 truncate font-medium text-admin-text">{row.sellerName}</span>
              <span className="font-semibold tabular-nums text-admin-primary">
                Rs {Number(row.amount).toLocaleString('en-IN')}
              </span>
              <AdminBadge tone={statusTone(row.status)}>{row.status}</AdminBadge>
              <span className="w-full text-xs text-admin-text-secondary sm:w-auto sm:text-sm">{formatDate(row.date)}</span>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  )
}
