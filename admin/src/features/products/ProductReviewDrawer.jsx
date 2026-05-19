import { ProductStatusBadge } from './ProductStatusBadge'
import { X } from 'lucide-react'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard } from '../../ui/AdminCard'

export function ProductReviewDrawer({ product, onClose, onApprove, onReject, onRequestInfo }) {
  if (!product) return null
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30">
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="sticky top-0 z-10 border-b border-admin-border bg-white/90 px-5 py-4 backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-heading text-xl font-semibold text-admin-primary">{product.name}</h3>
              <div className="mt-2">
                <ProductStatusBadge status={product.moderationStatus} />
              </div>
            </div>
            <button
              type="button"
              className="rounded-xl p-2 text-admin-text-secondary hover:bg-admin-bg hover:text-admin-text"
              onClick={onClose}
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <AdminCard className="p-4">
              <p className="text-xs font-semibold text-admin-text-secondary">Category</p>
              <p className="mt-1 font-medium text-admin-text">{product.category}</p>
              <p className="mt-4 text-xs font-semibold text-admin-text-secondary">Price</p>
              <p className="mt-1 font-medium text-admin-text">Rs {product.price}</p>
              <p className="mt-4 text-xs font-semibold text-admin-text-secondary">Moderation reason</p>
              <p className="mt-1 text-sm text-admin-text">{product.moderationReason || '-'}</p>
            </AdminCard>
            <AdminCard className="p-4">
              <p className="mb-3 text-xs font-semibold text-admin-text-secondary">Image Gallery</p>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((img) => (
                  <div key={img} className="h-28 rounded-xl bg-admin-bg ring-1 ring-admin-border/70" />
                ))}
              </div>
            </AdminCard>
          </div>
        </div>

        <div className="sticky bottom-0 z-10 border-t border-admin-border bg-white/90 px-5 py-4 backdrop-blur">
          <div className="flex flex-wrap justify-end gap-2">
            <AdminButton variant="warning" onClick={onRequestInfo}>
              Request Info
            </AdminButton>
            <AdminButton variant="danger" onClick={onReject}>
              Reject
            </AdminButton>
            <AdminButton variant="success" onClick={onApprove}>
              Approve
            </AdminButton>
          </div>
        </div>
      </div>
    </div>
  )
}

