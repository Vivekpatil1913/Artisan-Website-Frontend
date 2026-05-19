import { sharedStore } from './sharedStore'

export const enquiryService = {
  list: async (params = {}) => {
    const sellerId = sharedStore.getCurrentSellerId()
    const res = await sharedStore.listEnquiries({ ...params, sellerId })
    return { data: res.rows, meta: res }
  },
  listAdmin: async (params = {}) => {
    const res = await sharedStore.listEnquiries(params)
    return { data: res.rows, meta: res }
  },
}
