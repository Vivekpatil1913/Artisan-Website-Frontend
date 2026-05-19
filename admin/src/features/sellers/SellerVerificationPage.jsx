import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { adminApi } from '../../services/adminApi'
import { useAdminAuth } from '../../context/useAdminAuth'
import { ApproveSellerDialog } from './ApproveSellerDialog'
import { RejectSellerDialog } from './RejectSellerDialog'
import { SellerFiltersBar } from './SellerFiltersBar'
import { SellerReviewDrawer } from './SellerReviewDrawer'
import { SellerTable } from './SellerTable'
import { SuspendSellerDialog } from './SuspendSellerDialog'
import { useSharedStoreSubscription } from '../../../../src/hooks/useSharedStoreSubscription'
import { invalidateAdminModuleQueries } from '../../utils/queryInvalidation'
import { AdminStatCard } from '../../ui/AdminStatCard'
import { AdminCard } from '../../ui/AdminCard'
import { AdminButton } from '../../ui/AdminButton'

export default function SellerVerificationPage() {
  const queryClient = useQueryClient()
  const { adminUser } = useAdminAuth()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [selectedSeller, setSelectedSeller] = useState(null)
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [suspendOpen, setSuspendOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-sellers', search, status, page],
    queryFn: () => adminApi.listSellers({ search, status, page, pageSize: 8 }),
  })
  const rows = useMemo(() => data?.rows || [], [data?.rows])

  const refresh = () => {
    invalidateAdminModuleQueries(queryClient, 'sellers')
    invalidateAdminModuleQueries(queryClient, 'audit')
  }

  useSharedStoreSubscription((event) => {
    if (event.type === 'seller_status_updated') {
      invalidateAdminModuleQueries(queryClient, 'sellers')
      invalidateAdminModuleQueries(queryClient, 'audit')
    }
  })

  const approve = useMutation({
    mutationFn: () => adminApi.approveSeller({ sellerId: selectedSeller.id, admin: adminUser }),
    onSuccess: () => {
      toast.success('Seller approved and unlocked')
      setApproveOpen(false)
      setSelectedSeller(null)
      refresh()
    },
  })
  const reject = useMutation({
    mutationFn: (reason) => adminApi.rejectSeller({ sellerId: selectedSeller.id, reason, admin: adminUser }),
    onSuccess: () => {
      toast.success('Seller rejected')
      setRejectOpen(false)
      setSelectedSeller(null)
      refresh()
    },
  })
  const suspend = useMutation({
    mutationFn: (reason) => adminApi.suspendSeller({ sellerId: selectedSeller.id, reason, admin: adminUser }),
    onSuccess: () => {
      toast.success('Seller suspended')
      setSuspendOpen(false)
      setSelectedSeller(null)
      refresh()
    },
  })
  const reinstate = useMutation({
    mutationFn: () => adminApi.reinstateSeller({ sellerId: selectedSeller.id, admin: adminUser }),
    onSuccess: () => {
      toast.success('Seller reinstated')
      setSelectedSeller(null)
      refresh()
    },
  })

  const stats = useMemo(() => {
    const all = data?.total || 0
    const pending = rows.filter((r) => r.sellerStatus === 'pending_verification').length
    return { all, pending }
  }, [data?.total, rows])

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <AdminStatCard label="Total sellers in queue" value={stats.all} />
        <AdminStatCard label="Pending verification" value={stats.pending} tone="gold" />
      </div>
      <SellerFiltersBar search={search} setSearch={setSearch} status={status} setStatus={setStatus} />
      {isLoading ? <div className="text-sm text-slate-500">Loading sellers...</div> : null}
      <SellerTable rows={rows} onOpen={setSelectedSeller} />

      <AdminCard className="p-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <AdminButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </AdminButton>
          <span className="text-admin-text-secondary">
            Page <span className="font-semibold text-admin-text">{data?.page || 1}</span> / {data?.totalPages || 1}
          </span>
          <AdminButton
            variant="secondary"
            size="sm"
            disabled={page >= (data?.totalPages || 1)}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </AdminButton>
        </div>
      </AdminCard>

      <SellerReviewDrawer
        seller={selectedSeller}
        onClose={() => setSelectedSeller(null)}
        onApprove={() => setApproveOpen(true)}
        onReject={() => setRejectOpen(true)}
        onSuspend={() => setSuspendOpen(true)}
        onReinstate={() => reinstate.mutate()}
      />

      <ApproveSellerDialog open={approveOpen} onClose={() => setApproveOpen(false)} onConfirm={() => approve.mutate()} />
      <RejectSellerDialog open={rejectOpen} onClose={() => setRejectOpen(false)} onConfirm={(reason) => reject.mutate(reason)} />
      <SuspendSellerDialog open={suspendOpen} onClose={() => setSuspendOpen(false)} onConfirm={(reason) => suspend.mutate(reason)} />
    </div>
  )
}

