import { useQuery } from '@tanstack/react-query'
import { RevenueChart } from '../../components/charts/RevenueChart'
import { DataTable } from '../../components/tables/DataTable'
import { earningsService } from '../../services/earnings.service'

export default function EarningsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['seller-earnings'],
    queryFn: () => earningsService.summary(),
  })
  const rows = data?.data || []

  const columns = [
    { key: 'month', title: 'Month' },
    { key: 'revenue', title: 'Revenue', render: (row) => `Rs ${row.revenue}` },
  ]

  const total = rows.reduce((acc, item) => acc + Number(item.revenue || 0), 0)
  const latest = rows[rows.length - 1]?.revenue || 0
  const pending = Math.round(total * 0.15)

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-4 shadow-card">Net Earnings: Rs {total.toLocaleString('en-IN')}</div>
        <div className="rounded-xl bg-white p-4 shadow-card">Pending Payout: Rs {pending.toLocaleString('en-IN')}</div>
        <div className="rounded-xl bg-white p-4 shadow-card">This Month: Rs {Number(latest).toLocaleString('en-IN')}</div>
      </div>
      <div className="rounded-xl bg-white p-4 shadow-card">
        <RevenueChart data={rows} />
      </div>
      {isLoading ? <div className="text-sm text-text-secondary">Loading earnings...</div> : null}
      <DataTable columns={columns} rows={rows} />
    </div>
  )
}
