import { AdminCard } from '../../ui/AdminCard'

export default function AdminAccessDeniedPage() {
  return (
    <AdminCard className="p-8 text-center">
      <h2 className="font-heading text-2xl font-semibold text-admin-primary">403 Access Denied</h2>
      <p className="mt-2 text-sm text-admin-text-secondary">Your role does not have access to this module.</p>
    </AdminCard>
  )
}

