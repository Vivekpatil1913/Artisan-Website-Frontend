import { AdminBadge } from '../../ui/AdminBadge'
import { enquiryPriorityTone, formatPriorityLabel } from './enquiryConstants'

export function EnquiryPriorityBadge({ priority }) {
  return <AdminBadge tone={enquiryPriorityTone(priority)}>{formatPriorityLabel(priority)}</AdminBadge>
}
