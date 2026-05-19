export function sellerAuth(req, res, next) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  const sellerId = req.headers['x-seller-id']
  if (!sellerId) {
    return res.status(401).json({ message: 'Seller session invalid' })
  }

  req.sellerId = String(sellerId)
  next()
}
