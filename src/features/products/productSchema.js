import { z } from 'zod'

export const PRODUCT_CATEGORIES = [
  'Textile',
  'Decor',
  'Pottery',
  'Jewelry',
  'Woodwork',
  'Metalwork',
  'Paintings',
  'Other',
]

export const productFormSchema = z.object({
  productName: z.string().min(2, 'Product name is required'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  material: z.string().min(1, 'Material is required'),
  handmade: z.boolean(),
  customizable: z.boolean(),
  deliveryTime: z.string().min(1, 'Delivery time is required'),
  status: z.enum(['draft', 'active']),
  tags: z.string().optional(),
})

export function parseTagsInput(tagsInput) {
  if (!tagsInput || !String(tagsInput).trim()) return []
  return String(tagsInput)
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}
