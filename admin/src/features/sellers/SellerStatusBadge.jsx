const styles = {
  approved: 'bg-[#DCEFE5] text-[#1F5C3A]',
  pending_verification: 'bg-[#F6E7CD] text-[#7A4E12]',
  rejected: 'bg-[#F4DDDA] text-[#7E2A22]',
  suspended: 'bg-[#EFE0F4] text-[#5D1368]',
  incomplete_profile: 'bg-admin-bg text-admin-text-secondary ring-1 ring-admin-border/70',
}

export function SellerStatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status] || styles.incomplete_profile}`}>
      {String(status || '').replace('_', ' ')}
    </span>
  )
}

