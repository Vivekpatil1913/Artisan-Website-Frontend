import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { CheckCircle2, Clock, Wallet } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { adminApi } from '../../services/adminApi'
import { AdminBadge } from '../../ui/AdminBadge'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminDialog } from '../../ui/AdminDialog'

function payoutTone(status) {
  if (status === 'completed') return 'success'
  if (status === 'failed') return 'danger'
  return 'gold'
}

function formatRs(n) {
  return `Rs ${Number(n || 0).toLocaleString('en-IN')}`
}

function StatMini({ icon: Icon, label, value }) {
  return (
    <AdminCard className="p-4 ring-1 ring-admin-border/60">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-admin-text-secondary">{label}</p>
          <p className="mt-2 font-heading text-xl font-semibold text-admin-primary sm:text-2xl">{value}</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-admin-bg text-admin-primary ring-1 ring-admin-border/50">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </AdminCard>
  )
}

export default function AdminPayoutsPage() {
  const queryClient = useQueryClient()
  const [viewRow, setViewRow] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payouts'],
    queryFn: () => adminApi.listAdminPayouts({ pageSize: 100 }),
  })

  const rows = data?.rows || []

  const stats = useMemo(() => {
    const total = rows.reduce((a, r) => a + Number(r.amount || 0), 0)
    const pending = rows.filter((r) => r.status === 'pending').reduce((a, r) => a + Number(r.amount || 0), 0)
    const completed = rows.filter((r) => r.status === 'completed').reduce((a, r) => a + Number(r.amount || 0), 0)
    return { total, pending, completed }
  }, [rows])

  const trend = useMemo(() => {
    return [...rows]
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .map((r) => ({
        name: String(r.date).slice(5),
        amount: Number(r.amount || 0),
      }))
  }, [rows])

  const markPaid = useMutation({
    mutationFn: (id) => adminApi.markPayoutPaid(id),
    onSuccess: () => {
      toast.success('Marked as paid')
      queryClient.invalidateQueries({ queryKey: ['admin-payouts'] })
    },
    onError: (e) => toast.error(e?.message || 'Could not update payout'),
  })

  return (
    <div className="space-y-5">
      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Payouts" subtitle="Review seller settlements and mark payouts as completed." />
      </AdminCard>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-admin-bg ring-1 ring-admin-border/50" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <StatMini icon={Wallet} label="Total payouts" value={formatRs(stats.total)} />
          <StatMini icon={Clock} label="Pending" value={formatRs(stats.pending)} />
          <StatMini icon={CheckCircle2} label="Completed" value={formatRs(stats.completed)} />
        </div>
      )}

      {!isLoading && trend.length > 1 ? (
        <AdminCard className="p-4 sm:p-5">
          <AdminCardHeader title="Payout volume" subtitle="Amount by payout date (demo)." />
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={44} />
                <Tooltip
                  formatter={(v) => formatRs(v)}
                  contentStyle={{ borderRadius: 10, border: '1px solid rgba(45,50,90,0.1)', fontSize: 12 }}
                />
                <Line type="monotone" dataKey="amount" stroke="#9B26AF" strokeWidth={2} dot={{ r: 3 }} isAnimationActive />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      ) : null}

      <AdminCard className="overflow-hidden p-0">
        <div className="border-b border-admin-border/60 px-4 py-3 sm:px-5">
          <h3 className="font-heading text-sm font-semibold text-admin-primary">Payout queue</h3>
        </div>
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-admin-bg" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-admin-bg text-xs font-semibold uppercase tracking-wide text-admin-text-secondary">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Seller</th>
                  <th className="px-4 py-3 sm:px-5">Amount</th>
                  <th className="px-4 py-3 sm:px-5">Status</th>
                  <th className="px-4 py-3 sm:px-5">Method</th>
                  <th className="px-4 py-3 sm:px-5">Date</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border/60">
                {rows.map((row, idx) => (
                  <tr key={row.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-admin-bg/25'}>
                    <td className="px-4 py-3 font-medium text-admin-text sm:px-5">{row.sellerName}</td>
                    <td className="px-4 py-3 tabular-nums sm:px-5">{formatRs(row.amount)}</td>
                    <td className="px-4 py-3 sm:px-5">
                      <AdminBadge tone={payoutTone(row.status)}>{row.status}</AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-admin-text-secondary sm:px-5">{row.paymentMethod}</td>
                    <td className="px-4 py-3 text-admin-text-secondary sm:px-5">{row.date}</td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <AdminButton type="button" variant="secondary" size="sm" onClick={() => setViewRow(row)}>
                          View
                        </AdminButton>
                        <AdminButton
                          type="button"
                          size="sm"
                          disabled={row.status !== 'pending'}
                          loading={markPaid.isPending && markPaid.variables === row.id}
                          onClick={() => markPaid.mutate(row.id)}
                        >
                          Mark paid
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <AdminDialog open={Boolean(viewRow)} onClose={() => setViewRow(null)} title="Payout details" description={viewRow?.id}>
        {viewRow ? (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-admin-text-secondary">Seller</dt>
              <dd className="font-medium text-admin-text">{viewRow.sellerName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-admin-text-secondary">Amount</dt>
              <dd className="font-medium">{formatRs(viewRow.amount)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-admin-text-secondary">Status</dt>
              <dd>
                <AdminBadge tone={payoutTone(viewRow.status)}>{viewRow.status}</AdminBadge>
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-admin-text-secondary">Method</dt>
              <dd>{viewRow.paymentMethod}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-admin-text-secondary">Date</dt>
              <dd>{viewRow.date}</dd>
            </div>
          </dl>
        ) : null}
      </AdminDialog>
    </div>
  )
}
