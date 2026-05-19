import { api } from './api'

function getSellerId() {
  try {
    const raw = localStorage.getItem('sellerState')
    return raw ? JSON.parse(raw)?.id : null
  } catch {
    return null
  }
}

function sellerHeaders() {
  const sellerId = getSellerId()
  return sellerId ? { 'X-Seller-Id': sellerId } : {}
}

export function normalizeProduct(row) {
  if (!row) return row
  const id = row._id || row.id
  return {
    ...row,
    id,
    _id: id,
    name: row.productName || row.name,
    productName: row.productName || row.name,
    moderationStatus: row.moderation || row.moderationStatus || 'pending',
    moderation: row.moderation || row.moderationStatus || 'pending',
    moderationReason: row.reviewNote || row.moderationReason || null,
    reviewNote: row.reviewNote || row.moderationReason || null,
  }
}

export const productApi = {
  async list() {
    const { data } = await api.get('/seller/products', {
      headers: sellerHeaders(),
    })
    const rows = Array.isArray(data) ? data : data?.data || []
    return rows.map(normalizeProduct)
  },

  async getById(id) {
    const { data } = await api.get(`/seller/products/${id}`, {
      headers: sellerHeaders(),
    })
    return normalizeProduct(data)
  },

  async create(payload) {
    const { data } = await api.post('/seller/products', payload, {
      headers: sellerHeaders(),
    })
    return normalizeProduct(data)
  },

  async update(id, payload) {
    const { data } = await api.put(`/seller/products/${id}`, payload, {
      headers: sellerHeaders(),
    })
    return normalizeProduct(data)
  },

  async remove(id) {
    await api.delete(`/seller/products/${id}`, {
      headers: sellerHeaders(),
    })
  },
}

export function isApiEnabled() {
  const base = import.meta.env.VITE_API_BASE_URL
  return Boolean(base && !base.includes('mock.artisanhub.local'))
}
