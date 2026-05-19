import { useQuery } from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { adminApi } from '../../services/adminApi'
import { useSharedStoreSubscription } from '../../../../src/hooks/useSharedStoreSubscription'
import { invalidateAdminModuleQueries } from '../../utils/queryInvalidation'
import { AdminCard } from '../../ui/AdminCard'
import { AdminStatCard } from '../../ui/AdminStatCard'
import { AdminButton } from '../../ui/AdminButton'

export default function AdminDashboardPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { data: sellers } = useQuery({ queryKey: ['admin-dashboard-sellers'], queryFn: () => adminApi.listSellers({ pageSize: 200 }) })
  const { data: products } = useQuery({ queryKey: ['admin-dashboard-products'], queryFn: () => adminApi.listProducts({ pageSize: 200 }) })
  const { data: orders } = useQuery({ queryKey: ['admin-dashboard-orders'], queryFn: () => adminApi.listOrders({ pageSize: 200 }) })
  const { data: tickets } = useQuery({ queryKey: ['admin-dashboard-tickets'], queryFn: () => adminApi.listTickets({ pageSize: 200 }) })
  const { data: earnings } = useQuery({ queryKey: ['admin-dashboard-earnings'], queryFn: () => adminApi.listEarnings() })
  const { data: audit } = useQuery({ queryKey: ['admin-dashboard-audit'], queryFn: () => adminApi.listAuditLogs({ pageSize: 8 }) })
  useSharedStoreSubscription((event) => {
    if (event.type === 'seller_status_updated') {
      invalidateAdminModuleQueries(queryClient, 'sellers')
      invalidateAdminModuleQueries(queryClient, 'audit')
    }
    if (event.type === 'product_moderated') {
      invalidateAdminModuleQueries(queryClient, 'products')
      invalidateAdminModuleQueries(queryClient, 'audit')
    }
  })
  const cards = [
    { label: 'Sellers', value: sellers?.total || 0 },
    { label: 'Pending Approvals', value: sellers?.rows?.filter((s) => s.sellerStatus === 'pending_verification').length || 0 },
    { label: 'Pending Moderation', value: products?.rows?.filter((p) => p.moderationStatus === 'pending').length || 0 },
    { label: 'Orders', value: orders?.total || 0 },
    { label: 'Open Tickets', value: tickets?.rows?.filter((t) => t.status === 'open').length || 0 },
  ]

  const quickActions = [
    {
      label: 'Review pending sellers',
      to: '/admin/sellers?status=pending',
    },
    {
      label: 'Moderate products queue',
      to: '/admin/products/moderation',
    },
    {
      label: 'Process payouts',
      to: '/admin/payouts',
    },
  ]

  const handleQuickActionClick = (to) => {
    navigate(to)
  }
  const revenue = (earnings || []).reduce((acc, item) => acc + Number(item.revenue || 0), 0)
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <AdminStatCard
            key={card.label}
            label={card.label}
            value={card.value}
            tone={card.label.includes('Pending') ? 'gold' : 'primary'}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminCard className="p-4 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-admin-primary">Revenue trend</h3>
            <span className="text-sm text-admin-text-secondary">Total: Rs {revenue.toLocaleString('en-IN')}</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={earnings || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#2D325A" fill="#D18B1F33" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
        <div className="space-y-4">
          <AdminCard className="p-4">
            <h3 className="font-heading text-lg font-semibold text-admin-primary">Pending approvals</h3>
            <div className="mt-2 space-y-2">
              {(sellers?.rows || []).filter((s) => s.sellerStatus === 'pending_verification').slice(0, 4).map((s) => (
                <div key={s.id} className="flex items-center justify-between text-sm">
                  <span className="truncate text-admin-text">{s.fullName}</span>
                  <span className="font-semibold text-[#7A4E12]">Pending</span>
                </div>
              ))}
            </div>
          </AdminCard>
          <AdminCard className="p-4">
            <h3 className="font-heading text-lg font-semibold text-admin-primary">Quick actions</h3>
            <div className="mt-3 grid gap-2">
              {quickActions.map((action) => (
                <AdminButton
                  key={action.label}
                  type="button"
                  variant="secondary"
                  className="justify-start"
                  onClick={() => handleQuickActionClick(action.to)}
                >
                  {action.label}
                </AdminButton>
              ))}
            </div>
          </AdminCard>
        </div>
      </div>

      <AdminCard className="p-4">
        <h3 className="mb-2 font-heading text-lg font-semibold text-admin-primary">Recent activity</h3>
        <div className="space-y-2">
          {(audit?.rows || []).slice(0, 6).map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-admin-border/60 py-2 text-xs">
              <span className="font-semibold text-admin-text">{item.type}</span>
              <span className="text-admin-text-secondary">{item.adminName || '-'}</span>
              <span className="text-admin-text-secondary/70">{new Date(item.at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  )
}

