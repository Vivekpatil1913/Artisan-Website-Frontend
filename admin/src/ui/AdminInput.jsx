import clsx from 'clsx'
import { adminUi } from './adminStyles'

export function AdminInput({ className, ...props }) {
  return (
    <input
      className={clsx(
        'h-11 w-full rounded-xl bg-white px-3 text-sm text-admin-text ring-1 ring-admin-border placeholder:text-admin-text-secondary/70',
        'hover:ring-admin-primary/20',
        adminUi.transition,
        adminUi.focusRing,
        className,
      )}
      {...props}
    />
  )
}

export function AdminSelect({ className, children, ...props }) {
  return (
    <select
      className={clsx(
        'h-11 w-full rounded-xl bg-white px-3 text-sm text-admin-text ring-1 ring-admin-border',
        'hover:ring-admin-primary/20',
        adminUi.transition,
        adminUi.focusRing,
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function AdminLabel({ className, children, ...props }) {
  return (
    <label className={clsx('text-sm font-medium text-admin-text', className)} {...props}>
      {children}
    </label>
  )
}

export function AdminHelpText({ className, children }) {
  return <p className={clsx('text-xs text-admin-text-secondary', className)}>{children}</p>
}

