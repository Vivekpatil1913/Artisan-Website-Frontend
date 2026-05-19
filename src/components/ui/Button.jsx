import clsx from 'clsx'

export function Button({ children, className, variant = 'primary', ...props }) {
  const variants = {
    primary: 'bg-navy text-white hover:bg-navy-dark',
    secondary: 'bg-gold text-white hover:opacity-90',
    ghost: 'border border-border-gray bg-white text-navy hover:bg-light-gray',
    danger: 'bg-error text-white hover:opacity-90',
  }

  return (
    <button
      className={clsx(
        'rounded-lg px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-gold disabled:opacity-60',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
