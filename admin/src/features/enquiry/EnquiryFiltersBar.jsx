import { AdminCard } from '../../ui/AdminCard'
import { AdminButton } from '../../ui/AdminButton'
import { AdminInput, AdminSelect } from '../../ui/AdminInput'
import { AdminLabel } from '../../ui/AdminInput'
import {
  ENQUIRY_PRIORITY_OPTIONS,
  ENQUIRY_STATUS_OPTIONS,
  SORT_OPTIONS,
} from './enquiryConstants'

export function EnquiryFiltersBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  sortValue,
  onSortChange,
  onClear,
}) {
  return (
    <AdminCard className="p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <div className="sm:col-span-2 lg:col-span-2">
          <AdminLabel htmlFor="enq-search">Search</AdminLabel>
          <AdminInput
            id="enq-search"
            className="mt-1"
            placeholder="Customer, product, subject…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <div>
          <AdminLabel htmlFor="enq-status">Status</AdminLabel>
          <AdminSelect id="enq-status" className="mt-1" value={status} onChange={(e) => onStatusChange(e.target.value)}>
            {ENQUIRY_STATUS_OPTIONS.map((o) => (
              <option key={o.value || 'all'} value={o.value}>
                {o.label}
              </option>
            ))}
          </AdminSelect>
        </div>
        <div>
          <AdminLabel htmlFor="enq-priority">Priority</AdminLabel>
          <AdminSelect id="enq-priority" className="mt-1" value={priority} onChange={(e) => onPriorityChange(e.target.value)}>
            {ENQUIRY_PRIORITY_OPTIONS.map((o) => (
              <option key={o.value || 'all-p'} value={o.value}>
                {o.label}
              </option>
            ))}
          </AdminSelect>
        </div>
        <div>
          <AdminLabel htmlFor="enq-from">From date</AdminLabel>
          <AdminInput id="enq-from" type="date" className="mt-1" value={dateFrom} onChange={(e) => onDateFromChange(e.target.value)} />
        </div>
        <div>
          <AdminLabel htmlFor="enq-to">To date</AdminLabel>
          <AdminInput id="enq-to" type="date" className="mt-1" value={dateTo} onChange={(e) => onDateToChange(e.target.value)} />
        </div>
        <div className="sm:col-span-2 lg:col-span-2">
          <AdminLabel htmlFor="enq-sort">Sort</AdminLabel>
          <AdminSelect id="enq-sort" className="mt-1" value={sortValue} onChange={(e) => onSortChange(e.target.value)}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </AdminSelect>
        </div>
        <div className="flex items-end sm:col-span-2 lg:col-span-2">
          <AdminButton type="button" variant="secondary" className="w-full sm:w-auto" onClick={onClear}>
            Clear filters
          </AdminButton>
        </div>
      </div>
    </AdminCard>
  )
}
