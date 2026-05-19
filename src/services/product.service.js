import { sharedStore } from './sharedStore'
import { isApiEnabled, productApi } from './productApi'

function toStorePayload(payload) {
  return {
    name: payload.productName,
    productName: payload.productName,
    category: payload.category,
    description: payload.description,
    price: payload.price,
    stock: payload.stock,
    images: payload.images,
    material: payload.material,
    handmade: payload.handmade,
    customizable: payload.customizable,
    deliveryTime: payload.deliveryTime,
    status: payload.status,
    tags: payload.tags,
  }
}

/** Use local mock store only when API is unreachable or server error — not on 4xx validation. */
function shouldUseLocalFallback(error) {
  if (!error?.response) return true
  const status = error.response.status
  return status >= 500
}

async function withApiFallback(apiFn, localFn) {
  if (!isApiEnabled()) return localFn()
  try {
    return await apiFn()
  } catch (err) {
    if (shouldUseLocalFallback(err)) return localFn()
    throw err
  }
}

export const productService = {
  list: async (params = {}) => {
    const sellerId = sharedStore.getCurrentSellerId()
    return withApiFallback(
      async () => {
        const rows = await productApi.list()
        return { data: rows, meta: { rows, total: rows.length } }
      },
      async () => {
        const res = await sharedStore.listProducts({ ...params, sellerId })
        return { data: res.rows, meta: res }
      },
    )
  },

  getById: async (id) => {
    const sellerId = sharedStore.getCurrentSellerId()
    return withApiFallback(
      async () => ({ data: await productApi.getById(id) }),
      async () => ({ data: await sharedStore.getProductById(id, { sellerId }) }),
    )
  },

  create: async (payload) => {
    return withApiFallback(
      async () => ({ data: await productApi.create(payload) }),
      async () => ({ data: await sharedStore.createProduct(toStorePayload(payload)) }),
    )
  },

  update: async (id, payload) => {
    return withApiFallback(
      async () => ({ data: await productApi.update(id, payload) }),
      async () => ({
        data: await sharedStore.updateProduct({
          productId: id,
          patch: toStorePayload(payload),
        }),
      }),
    )
  },

  remove: async (id) => {
    return withApiFallback(
      async () => {
        await productApi.remove(id)
        return { data: true }
      },
      async () => {
        await sharedStore.deleteProduct(id)
        return { data: true }
      },
    )
  },

  listAdmin: async (params = {}) => {
    const res = await sharedStore.listProducts(params)
    return { data: res.rows, meta: res }
  },

  moderate: async (payload) => {
    const data = await sharedStore.moderateProduct(payload)
    return { data }
  },
}
