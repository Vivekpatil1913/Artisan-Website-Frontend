import { Product } from '../models/Product.js'

function validateProductBody(body, { requireImages = true } = {}) {
  const errors = []
  if (!body.productName?.trim()) errors.push('Product name is required')
  if (!body.category?.trim()) errors.push('Category is required')
  if (!body.description?.trim() || body.description.length < 10) {
    errors.push('Description must be at least 10 characters')
  }
  const price = Number(body.price)
  if (!Number.isFinite(price) || price <= 0) errors.push('Price must be greater than 0')
  const stock = Number(body.stock)
  if (!Number.isFinite(stock) || stock < 0) errors.push('Stock cannot be negative')
  if (!body.material?.trim()) errors.push('Material is required')
  if (!body.deliveryTime?.trim()) errors.push('Delivery time is required')
  if (requireImages && (!body.images || body.images.length === 0)) {
    errors.push('At least one product image is required')
  }
  return errors
}

export async function listSellerProducts(req, res) {
  try {
    const products = await Product.find({ sellerId: req.sellerId }).sort({ createdAt: -1 })
    res.json(products)
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to list products' })
  }
}

export async function getSellerProduct(req, res) {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      sellerId: req.sellerId,
    })
    if (!product) return res.status(404).json({ message: 'Product not found' })
    res.json(product)
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to get product' })
  }
}

export async function createSellerProduct(req, res) {
  try {
    const body = req.body
    const errors = validateProductBody(body)
    if (errors.length) return res.status(400).json({ message: errors.join(', ') })

    const product = await Product.create({
      productName: body.productName.trim(),
      category: body.category.trim(),
      description: body.description.trim(),
      price: Number(body.price),
      stock: Number(body.stock),
      images: body.images || [],
      material: body.material.trim(),
      handmade: Boolean(body.handmade),
      customizable: Boolean(body.customizable),
      deliveryTime: String(body.deliveryTime).trim(),
      status: body.status === 'active' ? 'active' : 'draft',
      tags: Array.isArray(body.tags) ? body.tags : [],
      sellerId: req.sellerId,
      moderation: 'pending',
      reviewNote: null,
    })

    res.status(201).json(product)
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create product' })
  }
}

export async function updateSellerProduct(req, res) {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      sellerId: req.sellerId,
    })
    if (!product) return res.status(404).json({ message: 'Product not found' })

    const body = req.body
    const errors = validateProductBody(
      { ...product.toObject(), ...body, images: body.images ?? product.images },
      { requireImages: false },
    )
    if (errors.length) return res.status(400).json({ message: errors.join(', ') })

    product.productName = body.productName?.trim() ?? product.productName
    product.category = body.category?.trim() ?? product.category
    product.description = body.description?.trim() ?? product.description
    product.price = body.price != null ? Number(body.price) : product.price
    product.stock = body.stock != null ? Number(body.stock) : product.stock
    if (body.images) product.images = body.images
    product.material = body.material?.trim() ?? product.material
    product.handmade = body.handmade != null ? Boolean(body.handmade) : product.handmade
    product.customizable =
      body.customizable != null ? Boolean(body.customizable) : product.customizable
    product.deliveryTime =
      body.deliveryTime != null ? String(body.deliveryTime).trim() : product.deliveryTime
    product.status = body.status === 'active' ? 'active' : body.status === 'draft' ? 'draft' : product.status
    product.tags = Array.isArray(body.tags) ? body.tags : product.tags
    product.moderation = 'pending'
    product.reviewNote = null

    await product.save()
    res.json(product)
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update product' })
  }
}

export async function deleteSellerProduct(req, res) {
  try {
    const result = await Product.findOneAndDelete({
      _id: req.params.id,
      sellerId: req.sellerId,
    })
    if (!result) return res.status(404).json({ message: 'Product not found' })
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete product' })
  }
}
