import clsx from 'clsx'
import { AdminCard } from './AdminCard'

export function AdminStatCard({ label, value, tone = 'primary', className }) {
  const valueClass =
    tone === 'primary'
      ? 'text-admin-primary'
      : tone === 'gold'
        ? 'text-[#7A4E12]'
        : tone === 'success'
          ? 'text-admin-success'
          : tone === 'danger'
            ? 'text-admin-danger'
            : 'text-admin-text'
  return (
    <AdminCard className={clsx('p-4', className)}>
      <p className="text-xs font-semibold text-admin-text-secondary">{label}</p>
      <p className={clsx('mt-2 font-heading text-3xl font-semibold leading-none', valueClass)}>{value}</p>
    </AdminCard>
  )
}

