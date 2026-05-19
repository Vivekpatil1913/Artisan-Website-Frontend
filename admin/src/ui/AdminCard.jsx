import clsx from 'clsx'
import { adminUi } from './adminStyles'

export function AdminCard({ className, children, ...props }) {
  return (
    <section className={clsx(adminUi.card, adminUi.cardPadding, className)} {...props}>
      {children}
    </section>
  )
}

export function AdminCardHeader({ title, subtitle, action, className }) {
  return (
    <div className={clsx('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        {title ? <h2 className={clsx('truncate text-lg font-semibold', adminUi.heading)}>{title}</h2> : null}
        {subtitle ? <p className={clsx('mt-1 text-sm', adminUi.muted)}>{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

