import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, Clock3, PackageCheck, Truck } from 'lucide-react'
import { adminApi } from '../../services/adminApi'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminBadge } from '../../ui/AdminBadge'

const PRODUCT_NAMES = ['Handwoven Cotton Saree', 'Brass Diyas Set', 'Terracotta Vase', 'Wood Carved Panel']

function orderTone(status) {
  if (status === 'delivered') return 'success'
  if (status === 'shipped') return 'purple'
  if (status === 'packed') return 'gold'
  if (status === 'cancelled') return 'danger'
  return 'neutral'
}

function paymentTone(status) {
  if (status === 'paid') return 'success'
  if (status === 'failed') return 'danger'
  return 'gold'
}

function derivePaymentStatus(order) {
  if (order.paymentStatus) return order.paymentStatus
  if (order.status === 'cancelled') return 'failed'
  if (order.status === 'pending') return 'pending'
  return 'paid'
}

function SummaryCard({ icon: Icon, label, value }) {
  return (
    <AdminCard className="p-4 ring-1 ring-admin-border/60">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-admin-text-secondary">{label}</p>
          <p className="mt-2 font-heading text-2xl font-semibold text-admin-primary">{value}</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-admin-bg text-admin-primary ring-1 ring-admin-border/50">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </AdminCard>
  )
}

export default function AdminOrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => adminApi.listOrders({ pageSize: 200 }),
  })
  const rows = useMemo(() => {
    return (data?.rows || []).map((item, idx) => ({
      ...item,
      productName: item.productName || PRODUCT_NAMES[idx % PRODUCT_NAMES.length],
      paymentStatus: derivePaymentStatus(item),
    }))
  }, [data?.rows])

  const summary = useMemo(() => {
    const all = data?.rows || []
    return {
      total: all.length,
      pending: all.filter((x) => x.status === 'pending').length,
      shipped: all.filter((x) => x.status === 'shipped').length,
      delivered: all.filter((x) => x.status === 'delivered').length,
    }
  }, [data?.rows])

  return (
    <div className="space-y-5">
      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Orders" subtitle="Track and update order fulfillment in a clean, lightweight workflow." />
      </AdminCard>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={PackageCheck} label="Total Orders" value={summary.total} />
        <SummaryCard icon={Clock3} label="Pending Orders" value={summary.pending} />
        <SummaryCard icon={Truck} label="Shipped Orders" value={summary.shipped} />
        <SummaryCard icon={CheckCircle2} label="Delivered Orders" value={summary.delivered} />
      </div>

      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-admin-bg text-left text-admin-text-secondary">
              <tr>
                <th className="px-4 py-3 font-semibold">Order ID</th>
                <th className="px-4 py-3 font-semibold">Customer Name</th>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Payment Status</th>
                <th className="px-4 py-3 font-semibold">Delivery Status</th>
                <th className="px-4 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-admin-text-secondary">
                    Loading orders...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-admin-text-secondary">
                    No seller orders found.
                  </td>
                </tr>
              ) : (
                rows.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={[
                      'border-t border-admin-border/70 hover:bg-admin-bg/65',
                      idx % 2 === 0 ? 'bg-white' : 'bg-admin-bg/25',
                    ].join(' ')}
                  >
                    <td className="px-4 py-3 font-medium text-admin-text">{item.id}</td>
                    <td className="px-4 py-3 text-admin-text">{item.customer}</td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-admin-text-secondary">{item.productName}</td>
                    <td className="px-4 py-3 font-medium text-admin-text">Rs {Number(item.amount || 0).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <AdminBadge tone={paymentTone(item.paymentStatus)}>{item.paymentStatus}</AdminBadge>
                    </td>
                    <td className="px-4 py-3">
                      <AdminBadge tone={orderTone(item.status)}>{item.status}</AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-admin-text-secondary">{item.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  )
}

