import { useCallback, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { adminApi } from '../../services/adminApi'
import { useAdminAuth } from '../../context/useAdminAuth'
import { ProductReviewDrawer } from './ProductReviewDrawer'
import { ProductModerationTable } from './ProductModerationTable'
import { RejectProductDialog } from './RejectProductDialog'
import { RequestInfoDialog } from './RequestInfoDialog'
import { useSharedStoreSubscription } from '../../../../src/hooks/useSharedStoreSubscription'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminInput, AdminSelect } from '../../ui/AdminInput'

export default function AdminProductsPage({ initialStatus = '' }) {
  const queryClient = useQueryClient()
  const { adminUser } = useAdminAuth()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(initialStatus)
  const [selected, setSelected] = useState(null)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, status],
    queryFn: () => adminApi.listProducts({ pageSize: 100, search, status }),
  })

  useSharedStoreSubscription(
    useCallback(
      (event) => {
        if (event.type === 'product_moderated') {
          queryClient.invalidateQueries({ queryKey: ['admin-products'] })
          queryClient.invalidateQueries({ queryKey: ['seller-products'] })
          queryClient.invalidateQueries({ queryKey: ['admin-audit-log'] })
        }
      },
      [queryClient],
    ),
  )

  const rows = useMemo(() => data?.rows || [], [data?.rows])
  const moderate = useMutation({
    mutationFn: ({ moderationStatus, reason }) =>
      adminApi.moderateProduct({
        productId: selected.id,
        moderationStatus,
        reason,
        adminId: adminUser.id,
        adminName: adminUser.name,
      }),
    onSuccess: (_, variables) => {
      toast.success(`Product ${variables.moderationStatus.replace('_', ' ')}`)
      setSelected(null)
      setRejectOpen(false)
      setInfoOpen(false)
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      queryClient.invalidateQueries({ queryKey: ['seller-products'] })
      queryClient.invalidateQueries({ queryKey: ['admin-audit-log'] })
    },
  })

  return (
    <div className="space-y-3">
      <AdminCard className="p-4">
        <AdminCardHeader title="Product Moderation" subtitle="Review product listings and moderation requests." />
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <AdminInput className="flex-1" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
          <AdminSelect className="sm:w-[220px]" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="request_info">Request Info</option>
          </AdminSelect>
        </div>
      </AdminCard>
      {isLoading ? <div className="text-sm text-slate-500">Loading moderation queue...</div> : null}
      <ProductModerationTable rows={rows} onOpen={setSelected} />

      <ProductReviewDrawer
        product={selected}
        onClose={() => setSelected(null)}
        onApprove={() => moderate.mutate({ moderationStatus: 'approved', reason: 'Approved by moderator' })}
        onReject={() => setRejectOpen(true)}
        onRequestInfo={() => setInfoOpen(true)}
      />
      <RejectProductDialog open={rejectOpen} onClose={() => setRejectOpen(false)} onConfirm={(reason) => moderate.mutate({ moderationStatus: 'rejected', reason })} />
      <RequestInfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} onConfirm={(reason) => moderate.mutate({ moderationStatus: 'request_info', reason })} />
    </div>
  )
}

