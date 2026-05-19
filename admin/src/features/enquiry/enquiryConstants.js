/** Enquiry workflow & priority labels — single source of truth for admin enquiry UI */

export const ENQUIRY_STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
]

export const ENQUIRY_PRIORITY_OPTIONS = [
  { value: '', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'priority:desc', label: 'Priority (high first)' },
  { value: 'priority:asc', label: 'Priority (low first)' },
]

/** AdminBadge tone mapping */
export function enquiryStatusTone(status) {
  switch (status) {
    case 'new':
      return 'purple'
    case 'in_progress':
      return 'gold'
    case 'resolved':
      return 'success'
    case 'closed':
      return 'neutral'
    default:
      return 'neutral'
  }
}

export function enquiryPriorityTone(priority) {
  switch (priority) {
    case 'urgent':
      return 'danger'
    case 'high':
      return 'gold'
    case 'medium':
      return 'neutral'
    case 'low':
      return 'success'
    default:
      return 'neutral'
  }
}

export function formatEnquiryStatusLabel(status) {
  if (!status) return ''
  return status === 'in_progress'
    ? 'In progress'
    : String(status).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export function formatPriorityLabel(priority) {
  if (!priority) return ''
  return String(priority).replace(/\b\w/g, (c) => c.toUpperCase())
}
