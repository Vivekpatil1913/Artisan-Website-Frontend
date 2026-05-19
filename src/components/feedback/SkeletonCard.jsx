import clsx from 'clsx'

export function SkeletonCard({ className }) {
  return <div className={clsx('animate-pulse rounded-xl bg-light-gray', className)} />
}

