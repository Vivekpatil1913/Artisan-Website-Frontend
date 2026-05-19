import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'

const tooltip = {
  borderRadius: 10,
  border: '1px solid rgba(45, 50, 90, 0.1)',
  fontSize: 12,
}

const axis = {
  tick: { fill: '#64748b', fontSize: 11 },
  tickLine: false,
  axisLine: { stroke: '#e2e8f0' },
}

function RsFmt(v) {
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`
  if (v >= 1000) return `${(v / 1000).toFixed(0)}k`
  return String(v)
}

export function EarningsSimpleCharts({ lineTrend, payoutMix }) {
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <AdminCard className="p-4 sm:p-5 lg:col-span-3">
        <AdminCardHeader title="Earnings trend" subtitle="Monthly platform revenue (demo data)." />
        <div className="mt-4 h-56 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineTrend || []} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf1" vertical={false} />
              <XAxis dataKey="name" {...axis} />
              <YAxis tickFormatter={RsFmt} width={40} {...axis} />
              <Tooltip formatter={(v) => `Rs ${Number(v).toLocaleString('en-IN')}`} contentStyle={tooltip} />
              <Line
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#9B26AF"
                strokeWidth={2}
                dot={{ r: 3, fill: '#9B26AF' }}
                activeDot={{ r: 5 }}
                isAnimationActive
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </AdminCard>

      <AdminCard className="p-4 sm:p-5 lg:col-span-2">
        <AdminCardHeader title="Payout mix" subtitle="High-level split (estimate)." />
        <div className="mt-4 h-56 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={payoutMix || []} margin={{ top: 8, right: 8, left: 0, bottom: 28 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf1" vertical={false} />
              <XAxis dataKey="name" {...axis} />
              <YAxis tickFormatter={RsFmt} width={40} {...axis} />
              <Tooltip formatter={(v) => `Rs ${Number(v).toLocaleString('en-IN')}`} contentStyle={tooltip} />
              <Bar dataKey="value" fill="#D18B1F" radius={[8, 8, 0, 0]} maxBarSize={48} isAnimationActive />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </AdminCard>
    </div>
  )
}
