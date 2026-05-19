import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { DataTable } from '../../components/tables/DataTable'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/dialogs/ConfirmDialog'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { productService } from '../../services/product.service'
import { useSharedStoreSubscription } from '../../hooks/useSharedStoreSubscription'

export default function ProductsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['seller-products'],
    queryFn: () => productService.list(),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => productService.remove(id),
    onSuccess: () => {
      toast.success('Product deleted')
      queryClient.invalidateQueries({ queryKey: ['seller-products'] })
      setDeleteId(null)
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || 'Delete failed')
    },
  })

  const filtered = useMemo(() => {
    const rows = data?.data || []
    const q = search.toLowerCase()
    if (!q) return rows
    return rows.filter((product) =>
      [product.id, product.name, product.productName, product.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [data?.data, search])

  const columns = [
    { key: 'id', title: 'ID', render: (row) => row.id || row._id },
    { key: 'name', title: 'Name', render: (row) => row.productName || row.name },
    { key: 'category', title: 'Category' },
    { key: 'price', title: 'Price', render: (row) => `Rs ${row.price}` },
    { key: 'status', title: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'moderationStatus',
      title: 'Moderation',
      render: (row) => (
        <StatusBadge status={row.moderationStatus || row.moderation || 'pending'} />
      ),
    },
    {
      key: 'moderationReason',
      title: 'Review Note',
      render: (row) => (
        <span className="text-xs text-text-secondary">
          {row.moderationReason || row.reviewNote || '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (row) => {
        const productId = row.id || row._id
        return (
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded border border-border-gray px-2 py-1 text-xs hover:bg-light-gray"
              onClick={() => navigate(`/seller/edit-product/${productId}`)}
            >
              Edit
            </button>
            <button
              type="button"
              className="rounded border border-error px-2 py-1 text-xs text-error hover:bg-error/10"
              onClick={() => setDeleteId(productId)}
            >
              Delete
            </button>
          </div>
        )
      },
    },
  ]

  useSharedStoreSubscription((event) => {
    if (
      event.type === 'product_moderated' ||
      event.type === 'product_created' ||
      event.type === 'product_updated' ||
      event.type === 'product_deleted'
    ) {
      queryClient.invalidateQueries({ queryKey: ['seller-products'] })
    }
  })

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          id="product-search"
          name="productSearch"
          className="w-full rounded border border-border-gray px-3 py-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products"
        />
        <Button type="button" onClick={() => navigate('/seller/add-product')}>
          Add Product
        </Button>
      </div>
      {isLoading ? <div className="text-sm text-text-secondary">Loading products...</div> : null}
      <DataTable columns={columns} rows={filtered} />
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete this product?"
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
      />
    </div>
  )
}
