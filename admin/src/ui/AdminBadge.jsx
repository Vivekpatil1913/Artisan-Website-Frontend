import clsx from 'clsx'

const tones = {
  neutral: 'bg-admin-bg text-admin-text ring-admin-border',
  gold: 'bg-[#F6E7CD] text-[#7A4E12] ring-[#E8C48B]',
  success: 'bg-[#DCEFE5] text-[#1F5C3A] ring-[#B9DEC9]',
  danger: 'bg-[#F4DDDA] text-[#7E2A22] ring-[#E6B9B3]',
  purple: 'bg-[#EFE0F4] text-[#5D1368] ring-[#D9B4E2]',
}

export function AdminBadge({ tone = 'neutral', className, children, ...props }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}

