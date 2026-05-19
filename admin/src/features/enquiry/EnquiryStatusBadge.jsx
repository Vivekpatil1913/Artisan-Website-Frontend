import { AdminBadge } from '../../ui/AdminBadge'
import { enquiryStatusTone, formatEnquiryStatusLabel } from './enquiryConstants'

export function EnquiryStatusBadge({ status }) {
  return <AdminBadge tone={enquiryStatusTone(status)}>{formatEnquiryStatusLabel(status)}</AdminBadge>
}
