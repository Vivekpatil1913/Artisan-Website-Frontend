import { enquiries as seedEnquiries, orders as seedOrders, products as seedProducts, revenueData } from '../data/mockData'

const DB_KEY = 'artisanSharedDb'
const SELLER_STATE_KEY = 'sellerState'
const EVENT_KEY = 'artisanSharedEvent'

function nowIso() {
  return new Date().toISOString()
}

function randomId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function buildInitialDb() {
  const sellerState = safeJsonParse(localStorage.getItem(SELLER_STATE_KEY), null)
  const sellerId = sellerState?.id || randomId('seller')
  const seller = {
    id: sellerId,
    fullName: sellerState?.fullName || 'Artisan Seller',
    email: sellerState?.email || 'artisan@example.com',
    mobile: sellerState?.mobile || '9876543210',
    sellerStatus: sellerState?.sellerStatus || 'incomplete_profile',
    rejectionReason: sellerState?.rejectionReason || null,
    suspendedReason: sellerState?.suspendedReason || null,
    onboardingData: sellerState?.onboardingData || {},
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }

  return {
    sellers: [seller],
    products: seedProducts.map((item) => ({
      ...item,
      sellerId,
      moderationStatus: item.status === 'active' ? 'approved' : 'pending',
      createdAt: nowIso(),
      updatedAt: nowIso(),
    })),
    orders: seedOrders.map((item) => ({ ...item, sellerId })),
    enquiries: seedEnquiries.map((item) => ({ ...item, sellerId })),
    earnings: revenueData.map((item) => ({ ...item, sellerId })),
    payouts: [
      {
        id: 'PAY-001',
        sellerId,
        sellerName: seller.fullName,
        amount: 18500,
        status: 'pending',
        paymentMethod: 'UPI',
        date: '2026-05-10',
      },
      {
        id: 'PAY-002',
        sellerId,
        sellerName: seller.fullName,
        amount: 42250,
        status: 'completed',
        paymentMethod: 'Bank transfer',
        date: '2026-05-08',
      },
      {
        id: 'PAY-003',
        sellerId,
        sellerName: seller.fullName,
        amount: 9200,
        status: 'failed',
        paymentMethod: 'UPI',
        date: '2026-05-06',
      },
      {
        id: 'PAY-004',
        sellerId,
        sellerName: seller.fullName,
        amount: 25600,
        status: 'pending',
        paymentMethod: 'NEFT',
        date: '2026-05-11',
      },
    ],
    tickets: [
      {
        id: 'T-100',
        sellerId,
        userName: 'Priya Shah',
        subject: 'Payout delay',
        status: 'open',
        createdAt: nowIso(),
      },
      {
        id: 'T-101',
        sellerId,
        userName: 'Rahul Patil',
        subject: 'Shipment tracking',
        status: 'in_progress',
        createdAt: nowIso(),
      },
      {
        id: 'T-102',
        sellerId,
        userName: 'Neha Kale',
        subject: 'Return request',
        status: 'resolved',
        createdAt: nowIso(),
      },
    ],
    auditLogs: [],
    notifications: [],
  }
}

let db = safeJsonParse(localStorage.getItem(DB_KEY), null) || buildInitialDb()
const listeners = new Set()

function persist() {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

function emit(type, payload) {
  const event = { type, payload, at: Date.now() }
  localStorage.setItem(EVENT_KEY, JSON.stringify(event))
  listeners.forEach((listener) => {
    try {
      listener(event)
    } catch {
      // no-op: listeners are isolated
    }
  })
}

function withDelay(value, ms = 120) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

function ensureSellerRecordFromState() {
  const sellerState = safeJsonParse(localStorage.getItem(SELLER_STATE_KEY), null)
  if (!sellerState) return

  const sellerId = sellerState.id || db.sellers[0]?.id || randomId('seller')
  const index = db.sellers.findIndex((item) => item.id === sellerId)
  const next = {
    id: sellerId,
    fullName: sellerState.fullName || 'Artisan Seller',
    email: sellerState.email || 'artisan@example.com',
    mobile: sellerState.mobile || '',
    sellerStatus: sellerState.sellerStatus || 'incomplete_profile',
    rejectionReason: sellerState.rejectionReason || null,
    suspendedReason: sellerState.suspendedReason || null,
    onboardingData: sellerState.onboardingData || {},
    createdAt: db.sellers[index]?.createdAt || nowIso(),
    updatedAt: nowIso(),
  }

  if (index >= 0) {
    db.sellers[index] = { ...db.sellers[index], ...next }
  } else {
    db.sellers.push(next)
  }
  persist()
}

function getCurrentSellerId() {
  const sellerState = safeJsonParse(localStorage.getItem(SELLER_STATE_KEY), null)
  return sellerState?.id || db.sellers[0]?.id
}

function syncSellerStateFromDb(sellerId) {
  const seller = db.sellers.find((item) => item.id === sellerId)
  if (!seller) return
  const sellerState = safeJsonParse(localStorage.getItem(SELLER_STATE_KEY), null)
  if (!sellerState) return
  if ((sellerState.id || seller.id) !== seller.id) return

  const next = {
    ...sellerState,
    id: seller.id,
    fullName: seller.fullName,
    email: seller.email,
    mobile: seller.mobile,
    sellerStatus: seller.sellerStatus,
    rejectionReason: seller.rejectionReason || null,
    suspendedReason: seller.suspendedReason || null,
    onboardingData: seller.onboardingData || sellerState.onboardingData || {},
  }
  localStorage.setItem(SELLER_STATE_KEY, JSON.stringify(next))
}

function applyFilters(items, filter = {}) {
  const q = String(filter.search || '').trim().toLowerCase()
  let list = [...items]
  if (q) {
    list = list.filter((item) => JSON.stringify(item).toLowerCase().includes(q))
  }
  if (filter.status) {
    list = list.filter((item) => item.sellerStatus === filter.status || item.status === filter.status || item.moderationStatus === filter.status || item.type === filter.status)
  }
  return list
}

function paginate(items, page = 1, pageSize = 10) {
  const p = Math.max(1, Number(page || 1))
  const size = Math.max(1, Number(pageSize || 10))
  const start = (p - 1) * size
  return {
    rows: items.slice(start, start + size),
    page: p,
    pageSize: size,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / size)),
  }
}

function sellerNameById(sellerId) {
  return db.sellers.find((s) => s.id === sellerId)?.fullName || 'Seller'
}

function seedAdminPayoutsIfEmpty() {
  if (Array.isArray(db.payouts) && db.payouts.length > 0) return
  const seller = db.sellers[0]
  const sid = seller?.id || randomId('seller')
  const name = seller?.fullName || 'Artisan Seller'
  db.payouts = [
    { id: 'PAY-001', sellerId: sid, sellerName: name, amount: 18500, status: 'pending', paymentMethod: 'UPI', date: '2026-05-10' },
    { id: 'PAY-002', sellerId: sid, sellerName: name, amount: 42250, status: 'completed', paymentMethod: 'Bank transfer', date: '2026-05-08' },
    { id: 'PAY-003', sellerId: sid, sellerName: name, amount: 9200, status: 'failed', paymentMethod: 'UPI', date: '2026-05-06' },
    { id: 'PAY-004', sellerId: sid, sellerName: name, amount: 25600, status: 'pending', paymentMethod: 'NEFT', date: '2026-05-11' },
  ]
  persist()
}

const ENQUIRY_LEGACY_STATUS = {
  accepted: 'in_progress',
  replied: 'in_progress',
  new: 'new',
  in_progress: 'in_progress',
  resolved: 'resolved',
  closed: 'closed',
}

const PRIORITY_ORDER = { urgent: 4, high: 3, medium: 2, low: 1 }

function normalizeEnquiry(raw, sellers) {
  const seller = sellers.find((s) => s.id === raw.sellerId)
  const sellerName = raw.sellerName || seller?.fullName || 'Artisan Seller'
  const customerName = raw.customerName || raw.buyer || 'Customer'
  const productName = raw.productName || raw.product || ''
  const message =
    raw.message || (raw.qty != null ? `Interested in quantity: ${raw.qty}` : '')
  const status = ENQUIRY_LEGACY_STATUS[raw.status] || raw.status || 'new'
  const createdAt = raw.createdAt || nowIso()
  const messagePreview =
    message.length > 100 ? `${message.slice(0, 100)}…` : message || '—'
  const baseHistory =
    Array.isArray(raw.conversationHistory) && raw.conversationHistory.length > 0
      ? raw.conversationHistory
      : [
          {
            id: `${raw.id || 'e'}_m0`,
            authorType: 'customer',
            authorName: customerName,
            body: message || 'Enquiry message',
            at: createdAt,
          },
        ]
  return {
    ...raw,
    customerName,
    buyer: customerName,
    productName,
    product: productName,
    sellerName,
    subject: raw.subject || 'Product enquiry',
    message,
    messagePreview,
    status,
    priority: raw.priority || 'medium',
    createdAt,
    updatedAt: raw.updatedAt || createdAt,
    customerEmail: raw.customerEmail || '',
    customerPhone: raw.customerPhone || '',
    productId: raw.productId || '',
    internalNotes: raw.internalNotes || '',
    conversationHistory: baseHistory,
    attachments: Array.isArray(raw.attachments) ? raw.attachments : [],
    assignedAdminName: raw.assignedAdminName || null,
  }
}

function filterEnquiryList(normalizedList, { search, status, priority, dateFrom, dateTo }) {
  let list = [...normalizedList]
  const q = String(search || '').trim().toLowerCase()
  if (q) {
    list = list.filter((e) => {
      const hay = [e.id, e.customerName, e.productName, e.subject, e.message, e.sellerName].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }
  if (status) {
    list = list.filter((e) => e.status === status)
  }
  if (priority) {
    list = list.filter((e) => e.priority === priority)
  }
  if (dateFrom) {
    const from = new Date(dateFrom)
    from.setHours(0, 0, 0, 0)
    list = list.filter((e) => new Date(e.createdAt) >= from)
  }
  if (dateTo) {
    const to = new Date(dateTo)
    to.setHours(23, 59, 59, 999)
    list = list.filter((e) => new Date(e.createdAt) <= to)
  }
  return list
}

function sortEnquiryList(list, sortBy = 'createdAt', sortDir = 'desc') {
  return [...list].sort((a, b) => {
    if (sortBy === 'priority') {
      const av = PRIORITY_ORDER[a.priority] || 0
      const bv = PRIORITY_ORDER[b.priority] || 0
      return sortDir === 'desc' ? bv - av : av - bv
    }
    const av = new Date(a.createdAt).getTime()
    const bv = new Date(b.createdAt).getTime()
    return sortDir === 'desc' ? bv - av : av - bv
  })
}

export const sharedStore = {
  subscribe(listener) {
    listeners.add(listener)
    const onStorage = (event) => {
      if (event.key !== EVENT_KEY || !event.newValue) return
      try {
        const parsed = JSON.parse(event.newValue)
        listener(parsed)
      } catch {
        // no-op
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  },

  async listSellers({ page = 1, pageSize = 10, search = '', status = '' } = {}) {
    ensureSellerRecordFromState()
    const filtered = applyFilters(db.sellers, { search, status })
    const paged = paginate(filtered, page, pageSize)
    return withDelay(paged)
  },

  async getSellerById(id) {
    ensureSellerRecordFromState()
    const seller = db.sellers.find((item) => item.id === id) || null
    return withDelay(seller)
  },

  async updateSellerStatus({ sellerId, nextStatus, reason, adminId, adminName }) {
    ensureSellerRecordFromState()
    const idx = db.sellers.findIndex((item) => item.id === sellerId)
    if (idx < 0) throw new Error('Seller not found')

    db.sellers[idx] = {
      ...db.sellers[idx],
      sellerStatus: nextStatus,
      rejectionReason: nextStatus === 'rejected' ? reason || 'Rejected by admin' : null,
      suspendedReason: nextStatus === 'suspended' ? reason || 'Suspended by admin' : null,
      updatedAt: nowIso(),
    }
    syncSellerStateFromDb(sellerId)

    const audit = {
      id: randomId('audit'),
      type: `SELLER_${String(nextStatus).toUpperCase()}`,
      sellerId,
      adminId: adminId || 'admin_unknown',
      adminName: adminName || 'Unknown Admin',
      reason: reason || null,
      at: nowIso(),
      immutable: true,
    }
    db.auditLogs.unshift(audit)
    persist()
    emit('seller_status_updated', { sellerId, nextStatus, audit })
    return withDelay(db.sellers[idx])
  },

  async listProducts({ page = 1, pageSize = 10, search = '', status = '', sellerId } = {}) {
    const pool = sellerId ? db.products.filter((p) => p.sellerId === sellerId) : db.products
    const filtered = applyFilters(pool, { search, status })
    return withDelay(paginate(filtered, page, pageSize))
  },

  async moderateProduct({ productId, moderationStatus, reason, adminId, adminName }) {
    const idx = db.products.findIndex((item) => item.id === productId)
    if (idx < 0) throw new Error('Product not found')
    db.products[idx] = {
      ...db.products[idx],
      moderationStatus,
      moderation: moderationStatus,
      moderationReason: reason || null,
      reviewNote: reason || null,
      status: moderationStatus === 'approved' ? 'active' : moderationStatus === 'rejected' ? 'rejected' : db.products[idx].status,
      updatedAt: nowIso(),
    }
    const audit = {
      id: randomId('audit'),
      type: `PRODUCT_${String(moderationStatus).toUpperCase()}`,
      productId,
      sellerId: db.products[idx].sellerId,
      adminId: adminId || 'admin_unknown',
      adminName: adminName || 'Unknown Admin',
      reason: reason || null,
      at: nowIso(),
      immutable: true,
    }
    db.auditLogs.unshift(audit)
    persist()
    emit('product_moderated', { productId, moderationStatus, audit })
    return withDelay(db.products[idx])
  },

  async getProductById(productId, { sellerId } = {}) {
    const product = db.products.find((item) => item.id === productId) || null
    if (!product) return withDelay(null)
    if (sellerId && product.sellerId !== sellerId) {
      throw new Error('You do not have access to this product')
    }
    return withDelay(product)
  },

  async createProduct(payload) {
    ensureSellerRecordFromState()
    const sellerId = getCurrentSellerId()
    if (!sellerId) throw new Error('Seller not found')

    const product = {
      id: randomId('P'),
      sellerId,
      name: payload.name || payload.productName,
      productName: payload.productName || payload.name,
      category: payload.category,
      description: payload.description || '',
      price: Number(payload.price),
      stock: Number(payload.stock),
      images: Array.isArray(payload.images) ? payload.images : [],
      material: payload.material || '',
      handmade: Boolean(payload.handmade),
      customizable: Boolean(payload.customizable),
      deliveryTime: payload.deliveryTime != null ? String(payload.deliveryTime) : '',
      deliveryDays: Number(payload.deliveryDays) || Number(payload.deliveryTime) || 0,
      status: payload.status || 'draft',
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      moderationStatus: 'pending',
      moderation: 'pending',
      moderationReason: null,
      reviewNote: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }

    db.products.unshift(product)
    persist()
    emit('product_created', { productId: product.id, sellerId })
    return withDelay(product)
  },

  async updateProduct({ productId, patch }) {
    ensureSellerRecordFromState()
    const sellerId = getCurrentSellerId()
    const idx = db.products.findIndex((item) => item.id === productId)
    if (idx < 0) throw new Error('Product not found')
    if (db.products[idx].sellerId !== sellerId) {
      throw new Error('You do not have access to this product')
    }

    const prev = db.products[idx]
    const next = {
      ...prev,
      ...patch,
      name: patch.name ?? patch.productName ?? prev.name,
      productName: patch.productName ?? patch.name ?? prev.productName ?? prev.name,
      price: patch.price != null ? Number(patch.price) : prev.price,
      stock: patch.stock != null ? Number(patch.stock) : prev.stock,
      handmade: patch.handmade != null ? Boolean(patch.handmade) : prev.handmade,
      customizable: patch.customizable != null ? Boolean(patch.customizable) : prev.customizable,
      deliveryTime:
        patch.deliveryTime != null ? String(patch.deliveryTime) : prev.deliveryTime,
      tags: patch.tags != null ? patch.tags : prev.tags,
      images: patch.images != null ? patch.images : prev.images,
      updatedAt: nowIso(),
    }

    if (
      patch.name ||
      patch.productName ||
      patch.category ||
      patch.price != null ||
      patch.description
    ) {
      next.moderationStatus = 'pending'
      next.moderation = 'pending'
      next.moderationReason = null
      next.reviewNote = null
    }

    db.products[idx] = next
    persist()
    emit('product_updated', { productId, sellerId })
    return withDelay(db.products[idx])
  },

  async deleteProduct(productId) {
    ensureSellerRecordFromState()
    const sellerId = getCurrentSellerId()
    const idx = db.products.findIndex((item) => item.id === productId)
    if (idx < 0) throw new Error('Product not found')
    if (db.products[idx].sellerId !== sellerId) {
      throw new Error('You do not have access to this product')
    }

    db.products.splice(idx, 1)
    persist()
    emit('product_deleted', { productId, sellerId })
    return withDelay(true)
  },

  async listOrders({ page = 1, pageSize = 10, search = '', status = '', sellerId } = {}) {
    const pool = sellerId ? db.orders.filter((o) => o.sellerId === sellerId) : db.orders
    const filtered = applyFilters(pool, { search, status })
    return withDelay(paginate(filtered, page, pageSize))
  },

  async updateOrderStatus({ orderId, status }) {
    const idx = db.orders.findIndex((item) => item.id === orderId)
    if (idx < 0) throw new Error('Order not found')
    db.orders[idx] = {
      ...db.orders[idx],
      status,
      updatedAt: nowIso(),
    }
    persist()
    emit('order_updated', { orderId, status })
    return withDelay(db.orders[idx])
  },

  async listEnquiries({
    page = 1,
    pageSize = 10,
    search = '',
    status = '',
    sellerId,
    priority = '',
    dateFrom = '',
    dateTo = '',
    sortBy = 'createdAt',
    sortDir = 'desc',
  } = {}) {
    ensureSellerRecordFromState()
    const pool = sellerId ? db.enquiries.filter((e) => e.sellerId === sellerId) : db.enquiries
    const normalized = pool.map((e) => normalizeEnquiry(e, db.sellers))
    let list = filterEnquiryList(normalized, { search, status, priority, dateFrom, dateTo })
    list = sortEnquiryList(list, sortBy, sortDir)
    return withDelay(paginate(list, page, pageSize))
  },

  async getEnquiryById(id) {
    ensureSellerRecordFromState()
    const raw = db.enquiries.find((e) => e.id === id) || null
    return withDelay(raw ? normalizeEnquiry(raw, db.sellers) : null)
  },

  async updateEnquiry({ id, patch }) {
    ensureSellerRecordFromState()
    const idx = db.enquiries.findIndex((e) => e.id === id)
    if (idx < 0) throw new Error('Enquiry not found')
    db.enquiries[idx] = {
      ...db.enquiries[idx],
      ...patch,
      updatedAt: nowIso(),
    }
    persist()
    emit('enquiry_updated', { id })
    return withDelay(normalizeEnquiry(db.enquiries[idx], db.sellers))
  },

  async deleteEnquiry(id) {
    ensureSellerRecordFromState()
    const idx = db.enquiries.findIndex((e) => e.id === id)
    if (idx < 0) throw new Error('Enquiry not found')
    db.enquiries.splice(idx, 1)
    persist()
    emit('enquiry_deleted', { id })
    return withDelay(true)
  },

  async appendEnquiryReply({ id, body, adminName, status, internalNotes }) {
    ensureSellerRecordFromState()
    const idx = db.enquiries.findIndex((e) => e.id === id)
    if (idx < 0) throw new Error('Enquiry not found')
    const raw = db.enquiries[idx]
    const history = Array.isArray(raw.conversationHistory) ? [...raw.conversationHistory] : []
    history.push({
      id: randomId('msg'),
      authorType: 'admin',
      authorName: adminName || 'Admin',
      body: String(body || '').trim(),
      at: nowIso(),
    })
    const mergedNotes =
      internalNotes != null && String(internalNotes).trim() !== ''
        ? String(internalNotes).trim()
        : raw.internalNotes
    db.enquiries[idx] = {
      ...raw,
      conversationHistory: history,
      status: status != null && status !== '' ? status : raw.status,
      internalNotes: mergedNotes,
      updatedAt: nowIso(),
    }
    persist()
    emit('enquiry_updated', { id })
    return withDelay(normalizeEnquiry(db.enquiries[idx], db.sellers))
  },

  async listTickets({ page = 1, pageSize = 10, search = '', status = '', sellerId } = {}) {
    ensureSellerRecordFromState()
    const pool = sellerId ? db.tickets.filter((t) => t.sellerId === sellerId) : db.tickets
    const enriched = pool.map((t) => ({
      ...t,
      userName: t.userName || sellerNameById(t.sellerId),
    }))
    const filtered = applyFilters(enriched, { search, status })
    return withDelay(paginate(filtered, page, pageSize))
  },

  async listAdminPayouts({ page = 1, pageSize = 20, search = '', status = '' } = {}) {
    ensureSellerRecordFromState()
    seedAdminPayoutsIfEmpty()
    const list = db.payouts.map((p) => ({
      ...p,
      sellerName: p.sellerName || sellerNameById(p.sellerId),
    }))
    const filtered = applyFilters(list, { search, status })
    return withDelay(paginate(filtered, page, pageSize))
  },

  async markPayoutPaid(payoutId) {
    ensureSellerRecordFromState()
    seedAdminPayoutsIfEmpty()
    const idx = db.payouts.findIndex((p) => p.id === payoutId)
    if (idx < 0) throw new Error('Payout not found')
    if (db.payouts[idx].status !== 'pending') {
      return withDelay(db.payouts[idx])
    }
    db.payouts[idx] = {
      ...db.payouts[idx],
      status: 'completed',
      paidAt: nowIso(),
    }
    persist()
    emit('payout_updated', { id: payoutId })
    return withDelay(db.payouts[idx])
  },

  async updateTicket({ id, patch }) {
    ensureSellerRecordFromState()
    const idx = db.tickets.findIndex((t) => t.id === id)
    if (idx < 0) throw new Error('Ticket not found')
    db.tickets[idx] = {
      ...db.tickets[idx],
      ...patch,
      updatedAt: nowIso(),
    }
    persist()
    emit('ticket_updated', { id })
    return withDelay(db.tickets[idx])
  },

  async listEarnings({ sellerId } = {}) {
    const pool = sellerId ? db.earnings.filter((e) => e.sellerId === sellerId) : db.earnings
    return withDelay(pool)
  },

  async createAuditEntry(entry) {
    const next = {
      id: randomId('audit'),
      at: nowIso(),
      immutable: true,
      ...entry,
    }
    db.auditLogs.unshift(next)
    persist()
    emit('audit_created', next)
    return withDelay(next)
  },

  async listAuditLogs({ page = 1, pageSize = 20, search = '' } = {}) {
    const filtered = applyFilters(db.auditLogs, { search })
    return withDelay(paginate(filtered, page, pageSize))
  },

  async listSellerActivity({ sellerId, page = 1, pageSize = 50 } = {}) {
    const list = db.auditLogs.filter((item) => item.sellerId === sellerId)
    return withDelay(paginate(list, page, pageSize))
  },

  async upsertSellerFromState() {
    ensureSellerRecordFromState()
    return withDelay(true)
  },

  getCurrentSellerId,
}

