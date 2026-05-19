import { useQuery } from '@tanstack/react-query'
import { CalendarClock, CalendarDays, CalendarRange, Wallet } from 'lucide-react'
import { adminApi } from '../../services/adminApi'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { EarningsRecentList } from './EarningsRecentList'
import { EarningsSimpleCharts } from './EarningsSimpleCharts'
import { EarningsStatStrip } from './EarningsStatStrip'

const CARD_ICONS = {
  weekly: CalendarClock,
  monthly: CalendarDays,
  yearly: CalendarRange,
  pending: Wallet,
}

export default function AdminEarningsPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-earnings-dashboard'],
    queryFn: () => adminApi.getEarningsDashboard(),
  })

  const cardsWithIcons = (data?.cards || []).map((c) => ({ ...c, icon: CARD_ICONS[c.key] }))

  return (
    <div className="space-y-5">
      <AdminCard className="p-4 sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <AdminCardHeader title="Earnings" subtitle="A concise view of revenue and payouts." />
          <button
            type="button"
            className="self-start text-sm font-medium text-admin-purple underline-offset-2 hover:underline sm:self-auto"
            onClick={() => refetch()}
          >
            {isFetching ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </AdminCard>

      {isError ? (
        <AdminCard className="border-admin-danger/30 bg-[#F4DDDA]/25 p-4 text-sm text-admin-danger">
          {error?.message || 'Could not load earnings.'}
        </AdminCard>
      ) : null}

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-admin-bg ring-1 ring-admin-border/50" />
          ))}
        </div>
      ) : (
        <EarningsStatStrip cards={cardsWithIcons} />
      )}

      {!isLoading && data ? <EarningsSimpleCharts lineTrend={data.lineTrend} payoutMix={data.payoutMix} /> : null}

      {!isLoading && data ? <EarningsRecentList rows={data.recentTransactions} /> : null}
    </div>
  )
}
