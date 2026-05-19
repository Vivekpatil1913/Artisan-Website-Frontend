import { sharedStore } from './sharedStore'

export const orderService = {
  list: async (params = {}) => {
    const sellerId = sharedStore.getCurrentSellerId()
    const res = await sharedStore.listOrders({ ...params, sellerId })
    return { data: res.rows, meta: res }
  },
  listAdmin: async (params = {}) => {
    const res = await sharedStore.listOrders(params)
    return { data: res.rows, meta: res }
  },
}
