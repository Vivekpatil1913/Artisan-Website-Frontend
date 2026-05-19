import { AdminDialog } from '../../ui/AdminDialog'
import { AdminButton } from '../../ui/AdminButton'

export function ApproveSellerDialog({ open, onClose, onConfirm }) {
  if (!open) return null
  return (
    <AdminDialog open={open} onClose={onClose} title="Approve seller" description="This will unlock all seller modules instantly.">
      <div className="mt-2 flex flex-wrap justify-end gap-2">
        <AdminButton variant="secondary" onClick={onClose}>
          Cancel
        </AdminButton>
        <AdminButton variant="success" onClick={onConfirm}>
          Approve
        </AdminButton>
      </div>
    </AdminDialog>
  )
}

