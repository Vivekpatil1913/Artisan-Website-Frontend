import { sharedStore } from '../../../src/services/sharedStore'
import { fetchEarningsDashboard } from './earningsDashboardApi'

export const adminApi = {
  listSellers: async (params = {}) => sharedStore.listSellers(params),
  getSellerById: async (sellerId) => sharedStore.getSellerById(sellerId),
  approveSeller: async ({ sellerId, admin }) =>
    sharedStore.updateSellerStatus({
      sellerId,
      nextStatus: 'approved',
      reason: 'Approved after review',
      adminId: admin.id,
      adminName: admin.name,
    }),
  rejectSeller: async ({ sellerId, reason, admin }) =>
    sharedStore.updateSellerStatus({
      sellerId,
      nextStatus: 'rejected',
      reason: reason || 'Rejected by admin',
      adminId: admin.id,
      adminName: admin.name,
    }),
  suspendSeller: async ({ sellerId, reason, admin }) =>
    sharedStore.updateSellerStatus({
      sellerId,
      nextStatus: 'suspended',
      reason: reason || 'Suspended by admin',
      adminId: admin.id,
      adminName: admin.name,
    }),
  reinstateSeller: async ({ sellerId, admin }) =>
    sharedStore.updateSellerStatus({
      sellerId,
      nextStatus: 'approved',
      reason: 'Reinstated by admin',
      adminId: admin.id,
      adminName: admin.name,
    }),
  listProducts: async (params = {}) => sharedStore.listProducts(params),
  moderateProduct: async (payload) => sharedStore.moderateProduct(payload),
  listOrders: async (params = {}) => sharedStore.listOrders(params),
  updateOrderStatus: async (payload) => sharedStore.updateOrderStatus(payload),
  listEnquiries: async (params = {}) => sharedStore.listEnquiries(params),
  getEnquiryById: async (id) => sharedStore.getEnquiryById(id),
  updateEnquiry: async (payload) => sharedStore.updateEnquiry(payload),
  deleteEnquiry: async (id) => sharedStore.deleteEnquiry(id),
  appendEnquiryReply: async (payload) => sharedStore.appendEnquiryReply(payload),
  listEarnings: async () => sharedStore.listEarnings({}),
  getEarningsDashboard: async () => fetchEarningsDashboard(),
  listTickets: async (params = {}) => sharedStore.listTickets(params),
  listAdminPayouts: async (params = {}) => sharedStore.listAdminPayouts(params),
  markPayoutPaid: async (payoutId) => sharedStore.markPayoutPaid(payoutId),
  updateTicket: async (payload) => sharedStore.updateTicket(payload),
  listAuditLogs: async (params = {}) => sharedStore.listAuditLogs(params),
  listSellerActivity: async (params = {}) => sharedStore.listSellerActivity(params),
}

