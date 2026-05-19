import { sharedStore } from './sharedStore'

export const earningsService = {
  summary: async () => {
    const sellerId = sharedStore.getCurrentSellerId()
    const data = await sharedStore.listEarnings({ sellerId })
    return { data }
  },
  listAdmin: async () => {
    const data = await sharedStore.listEarnings({})
    return { data }
  },
}
