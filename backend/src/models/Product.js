import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    images: { type: [String], default: [] },
    material: { type: String, default: '' },
    handmade: { type: Boolean, default: false },
    customizable: { type: Boolean, default: false },
    deliveryTime: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'active', 'rejected'], default: 'draft' },
    tags: { type: [String], default: [] },
    sellerId: { type: String, required: true, index: true },
    moderation: { type: String, default: 'pending' },
    reviewNote: { type: String, default: null },
  },
  { timestamps: true },
)

productSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id.toString()
    return ret
  },
})

export const Product = mongoose.model('Product', productSchema)
