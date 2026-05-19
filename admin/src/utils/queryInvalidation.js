export function invalidateAdminModuleQueries(queryClient, module) {
  const map = {
    sellers: [['admin-sellers'], ['admin-dashboard-sellers']],
    products: [['admin-products'], ['seller-products'], ['admin-dashboard-products']],
    audit: [['admin-audit-log'], ['admin-dashboard-audit']],
    orders: [['admin-orders'], ['admin-dashboard-orders']],
    tickets: [['admin-support'], ['admin-dashboard-tickets']],
  }
  ;(map[module] || []).forEach((queryKey) => {
    queryClient.invalidateQueries({ queryKey })
  })
}

