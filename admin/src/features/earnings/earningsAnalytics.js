/**
 * Lightweight earnings view for the admin panel (demo store).
 */

const PLATFORM_COMMISSION_RATE = 0.12

function num(v) {
  return Number(v) || 0
}

function sellerMap(sellerRows) {
  const map = new Map()
  for (const s of sellerRows) {
    map.set(s.id, s)
  }
  return map
}

export function ordersToTransactions(orderRows, sellerRows) {
  const sm = sellerMap(sellerRows)
  return orderRows.map((o, i) => {
    const amount = num(o.amount)
    const settled = ['delivered', 'shipped', 'packed'].includes(String(o.status || '').toLowerCase())
    return {
      id: `TX-${o.id}`,
      sellerName: sm.get(o.sellerId)?.fullName || 'Seller',
      orderId: o.id,
      amount,
      status: settled ? 'completed' : 'pending',
      date: o.date || '2026-05-01',
    }
  })
}

function sum(arr, fn) {
  return arr.reduce((a, x) => a + fn(x), 0)
}

function pctChange(current, previous) {
  if (!previous || previous === 0) return null
  const p = ((current - previous) / previous) * 100
  return Math.round(p * 10) / 10
}

/**
 * @param {{ earnings: any[], orders: any[], sellers: any[] }} input
 */
export function buildSimpleEarnings({ earnings, orders, sellers }) {
  const earningsRows = Array.isArray(earnings) ? earnings : []
  const orderRows = Array.isArray(orders) ? orders : []
  const sellerRows = Array.isArray(sellers) ? sellers : []

  const totalRevenue = sum(earningsRows, (e) => num(e.revenue))
  const monthlySeries = earningsRows.map((e) => ({ label: e.month, revenue: num(e.revenue) }))
  const last = monthlySeries[monthlySeries.length - 1]?.revenue ?? 0
  const prev = monthlySeries[monthlySeries.length - 2]?.revenue ?? last * 0.94
  const monthly = Math.round(last)
  const weekly = Math.round(monthly / 4.33)
  const yearly = Math.round(sum(monthlySeries, (m) => m.revenue) || totalRevenue)
  const pendingPayouts = Math.round(totalRevenue * 0.22)

  const mDelta = pctChange(last, prev)
  const growth = (delta) =>
    delta == null ? null : `${delta >= 0 ? '+' : ''}${delta}% vs prior month`

  const cards = [
    {
      key: 'weekly',
      label: 'Weekly earnings',
      amount: weekly,
      hint: growth(mDelta != null ? mDelta * 0.35 : null),
    },
    {
      key: 'monthly',
      label: 'Monthly earnings',
      amount: monthly,
      hint: growth(mDelta),
    },
    {
      key: 'yearly',
      label: 'Yearly earnings',
      amount: yearly,
      hint: growth(mDelta != null ? mDelta * 0.8 : null),
    },
    {
      key: 'pending',
      label: 'Pending payouts',
      amount: pendingPayouts,
      hint: 'Settlement queue',
    },
  ]

  const lineTrend =
    monthlySeries.length > 0
      ? monthlySeries.map((m) => ({ name: m.label, revenue: m.revenue }))
      : [{ name: '—', revenue: 0 }]

  const completedEstimate = Math.round(totalRevenue * 0.64)
  const payoutMix = [
    { name: 'Pending', value: pendingPayouts },
    { name: 'Completed', value: completedEstimate },
  ]

  const txs = ordersToTransactions(orderRows, sellerRows)
  txs.sort((a, b) => String(b.date).localeCompare(String(a.date)))
  const recentTransactions = txs.slice(0, 5)

  return { cards, lineTrend, payoutMix, recentTransactions }
}
