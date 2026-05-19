import { AdminCard } from '../../ui/AdminCard'
import { AdminInput, AdminSelect } from '../../ui/AdminInput'

export function SellerFiltersBar({ search, setSearch, status, setStatus }) {
  return (
    <AdminCard className="p-4">
      <div className="flex flex-wrap gap-2">
      <AdminInput
        className="min-w-60 flex-1"
        placeholder="Search seller, mobile, email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <AdminSelect
        className="w-full sm:w-auto"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value="">All statuses</option>
        <option value="pending_verification">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="suspended">Suspended</option>
      </AdminSelect>
      </div>
    </AdminCard>
  )
}

