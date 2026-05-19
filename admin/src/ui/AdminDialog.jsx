import clsx from 'clsx'
import { X } from 'lucide-react'
import { AdminCard } from './AdminCard'

export function AdminDialog({ open, title, description, children, onClose, className }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className={clsx('w-full max-w-md', className)} role="dialog" aria-modal="true" aria-label={title || 'Dialog'}>
        <AdminCard className="relative p-5">
          <button
            type="button"
            className="absolute right-3 top-3 rounded-xl p-2 text-admin-text-secondary hover:bg-admin-bg hover:text-admin-text"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          {title ? <h3 className="pr-10 font-heading text-xl font-semibold text-admin-primary">{title}</h3> : null}
          {description ? <p className="mt-1 pr-10 text-sm text-admin-text-secondary">{description}</p> : null}
          <div className="mt-4">{children}</div>
        </AdminCard>
      </div>
    </div>
  )
}

