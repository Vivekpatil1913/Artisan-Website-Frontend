import axios from 'axios'
import toast from 'react-hot-toast'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://mock.artisanhub.local/api',
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  try {
    const raw = localStorage.getItem('sellerState')
    const sellerId = raw ? JSON.parse(raw)?.id : null
    if (sellerId) config.headers['X-Seller-Id'] = sellerId
  } catch {
    // no-op
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const cfg = error?.config || {}
    const suppressErrorToast = Boolean(cfg?.suppressErrorToast)
    const isCanceled =
      error?.code === 'ERR_CANCELED' ||
      error?.name === 'CanceledError' ||
      String(error?.message || '').toLowerCase().includes('canceled')
    const status = error?.response?.status

    let sellerStatus
    try {
      const raw = localStorage.getItem('sellerState')
      sellerStatus = raw ? JSON.parse(raw)?.sellerStatus : undefined
    } catch {}

    const suppressForPending403 =
      status === 403 && sellerStatus === 'pending_verification'

    if (error.response?.status === 401) localStorage.removeItem('token')

    if (!suppressErrorToast && !isCanceled && !suppressForPending403) {
      toast.error(error.response?.data?.message || 'Request failed')
    }

    return Promise.reject(error)
  },
)
