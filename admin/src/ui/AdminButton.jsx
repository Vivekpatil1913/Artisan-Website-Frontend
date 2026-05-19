import clsx from 'clsx'
import { adminUi } from './adminStyles'

const variants = {
  // Primary CTA for admin should be purple (PRD)
  primary: 'bg-admin-purple text-white hover:bg-[#84209A] active:bg-[#6F1B82]',
  secondary:
    'bg-white text-admin-primary ring-1 ring-admin-border hover:ring-admin-primary/30 hover:bg-admin-bg/60 active:bg-admin-bg',
  danger: 'bg-admin-danger text-white hover:bg-[#A83227] active:bg-[#8F2B22]',
  success: 'bg-admin-success text-white hover:bg-[#256F44] active:bg-[#1F603B]',
  warning: 'bg-admin-gold text-white hover:bg-[#B8791B] active:bg-[#A56C18]',
}

export function AdminButton({
  as: Comp = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  ...props
}) {
  const isDisabled = Boolean(disabled || loading)

  return (
    <Comp
      className={clsx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium',
        adminUi.transition,
        adminUi.focusRing,
        variants[variant],
        size === 'sm' ? 'h-9 px-3 text-sm' : null,
        size === 'md' ? 'h-10 px-4 text-sm' : null,
        size === 'lg' ? 'h-11 px-5 text-base' : null,
        isDisabled ? 'cursor-not-allowed opacity-60' : null,
        className,
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </Comp>
  )
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
    />
  )
}

