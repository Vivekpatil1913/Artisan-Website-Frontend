import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { FormInput } from '../../components/forms/FormInput'
import { Button } from '../../components/ui/Button'
import { productService } from '../../services/product.service'
import {
  PRODUCT_CATEGORIES,
  parseTagsInput,
  productFormSchema,
} from './productSchema'
import { readImageFilesAsDataUrls } from './productImageUtils'

const defaultValues = {
  productName: '',
  category: '',
  description: '',
  price: '',
  stock: '',
  material: '',
  handmade: false,
  customizable: false,
  deliveryTime: '',
  status: 'draft',
  tags: '',
}

export default function SellerAddProduct() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [images, setImages] = useState([])
  const [imageError, setImageError] = useState('')

  const { data: existing, isLoading: loadingProduct } = useQuery({
    queryKey: ['seller-product', id],
    queryFn: () => productService.getById(id),
    enabled: isEdit,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  })

  useEffect(() => {
    if (!existing?.data) return
    const p = existing.data
    reset({
      productName: p.productName || p.name || '',
      category: p.category || '',
      description: p.description || '',
      price: String(p.price ?? ''),
      stock: String(p.stock ?? ''),
      material: p.material || '',
      handmade: Boolean(p.handmade),
      customizable: Boolean(p.customizable),
      deliveryTime: p.deliveryTime || String(p.deliveryDays || ''),
      status: p.status === 'active' ? 'active' : 'draft',
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
    })
    setImages(Array.isArray(p.images) ? p.images : [])
  }, [existing?.data, reset])

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      isEdit ? productService.update(id, payload) : productService.create(payload),
    onSuccess: () => {
      toast.success(isEdit ? 'Product updated' : 'Product created')
      queryClient.invalidateQueries({ queryKey: ['seller-products'] })
      navigate('/products')
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to save product')
    },
  })

  const onImageChange = async (event) => {
    setImageError('')
    try {
      const added = await readImageFilesAsDataUrls(event.target.files)
      setImages((prev) => [...prev, ...added])
      event.target.value = ''
    } catch (err) {
      setImageError(err.message)
    }
  }

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmit = handleSubmit(async (values) => {
    if (images.length === 0) {
      setImageError('At least one product image is required')
      return
    }

    const payload = {
      productName: values.productName,
      category: values.category,
      description: values.description,
      price: values.price,
      stock: values.stock,
      material: values.material,
      handmade: values.handmade,
      customizable: values.customizable,
      deliveryTime: values.deliveryTime,
      status: values.status,
      tags: parseTagsInput(values.tags),
      images,
    }

    await saveMutation.mutateAsync(payload)
  })

  if (isEdit && loadingProduct) {
    return <div className="text-sm text-text-secondary">Loading product...</div>
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-navy">
            {isEdit ? 'Edit Product' : 'Add Product'}
          </h1>
          <p className="text-sm text-text-secondary">
            New listings are submitted for admin moderation before going live.
          </p>
        </div>
        <Link to="/products" className="text-sm text-navy hover:underline">
          Back to My Products
        </Link>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 rounded-xl bg-white p-5 shadow-card">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Basic Info
          </h2>
          <FormInput
            label="Product Name"
            {...register('productName')}
            error={errors.productName?.message}
          />
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-text-secondary">Category</span>
            <select
              className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
              {...register('category')}
            >
              <option value="">Select category</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category ? (
              <span className="text-xs text-error">{errors.category.message}</span>
            ) : null}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-text-secondary">Description</span>
            <textarea
              rows={4}
              className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
              {...register('description')}
            />
            {errors.description ? (
              <span className="text-xs text-error">{errors.description.message}</span>
            ) : null}
          </label>
          <div className="grid gap-3 md:grid-cols-2">
            <FormInput
              label="Price (Rs)"
              type="number"
              step="0.01"
              {...register('price')}
              error={errors.price?.message}
            />
            <FormInput
              label="Stock Quantity"
              type="number"
              {...register('stock')}
              error={errors.stock?.message}
            />
          </div>
        </section>

        <section className="space-y-3 border-t border-border-gray pt-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Product Details
          </h2>
          <FormInput
            label="Material"
            {...register('material')}
            error={errors.material?.message}
          />
          <FormInput
            label="Delivery Time (e.g. 5-7 business days)"
            {...register('deliveryTime')}
            error={errors.deliveryTime?.message}
          />
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('handmade')} />
              Handmade
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('customizable')} />
              Customizable
            </label>
          </div>
        </section>

        <section className="space-y-3 border-t border-border-gray pt-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Media
          </h2>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={onImageChange}
            className="block w-full text-sm"
          />
          {imageError ? <span className="text-xs text-error">{imageError}</span> : null}
          {images.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {images.map((src, index) => (
                <div key={index} className="relative">
                  <img
                    src={src}
                    alt={`Product ${index + 1}`}
                    className="h-20 w-20 rounded-lg border border-border-gray object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -right-1 -top-1 rounded-full bg-error px-1.5 text-xs text-white"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <section className="space-y-3 border-t border-border-gray pt-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Extra
          </h2>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-text-secondary">Product Status</span>
            <select
              className="rounded-lg border border-border-gray bg-white px-3 py-2"
              {...register('status')}
            >
              <option value="draft">Draft</option>
              <option value="active">Active (pending moderation)</option>
            </select>
          </label>
          <FormInput
            label="Tags (comma separated)"
            placeholder="handmade, cotton, festive"
            {...register('tags')}
            error={errors.tags?.message}
          />
        </section>

        <div className="flex flex-wrap justify-end gap-2 border-t border-border-gray pt-4">
          <Button type="button" variant="ghost" onClick={() => navigate('/products')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || saveMutation.isPending}>
            {isSubmitting || saveMutation.isPending ? 'Saving...' : 'Save Product'}
          </Button>
        </div>
      </form>
    </div>
  )
}
