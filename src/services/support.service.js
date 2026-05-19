import { sharedStore } from './sharedStore'

export const supportService = {
  list: async (params = {}) => {
    const sellerId = sharedStore.getCurrentSellerId()
    const res = await sharedStore.listTickets({ ...params, sellerId })
    return { data: res.rows, meta: res }
  },
  listAdmin: async (params = {}) => {
    const res = await sharedStore.listTickets(params)
    return { data: res.rows, meta: res }
  },
}
