import { sharedStore } from '../../../src/services/sharedStore'
import { buildSimpleEarnings } from '../features/earnings/earningsAnalytics'

export async function fetchEarningsDashboard() {
  const [earnings, ordersPage, sellersPage] = await Promise.all([
    sharedStore.listEarnings({}),
    sharedStore.listOrders({ page: 1, pageSize: 500 }),
    sharedStore.listSellers({ page: 1, pageSize: 200 }),
  ])

  const orders = ordersPage?.rows || ordersPage || []
  const sellers = sellersPage?.rows || sellersPage || []

  return buildSimpleEarnings({
    earnings,
    orders,
    sellers,
  })
}
