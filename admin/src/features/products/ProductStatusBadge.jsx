const styles = {
  approved: 'bg-[#DCEFE5] text-[#1F5C3A]',
  pending: 'bg-[#F6E7CD] text-[#7A4E12]',
  rejected: 'bg-[#F4DDDA] text-[#7E2A22]',
  request_info: 'bg-[#F6E7CD] text-[#7A4E12]',
}

export function ProductStatusBadge({ status }) {
  const value = status || 'pending'
  return <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[value] || styles.pending}`}>{String(value).replace('_', ' ')}</span>
}

