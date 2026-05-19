import { useState } from 'react'
import { AdminDialog } from '../../ui/AdminDialog'
import { AdminButton } from '../../ui/AdminButton'

export function RejectSellerDialog({ open, onClose, onConfirm }) {
  const [reason, setReason] = useState('')
  if (!open) return null
  return (
    <AdminDialog open={open} onClose={onClose} title="Reject seller" description="Add a clear reason for the audit log and seller notification.">
      <textarea
        className="min-h-28 w-full rounded-xl bg-white px-3 py-2 text-sm text-admin-text ring-1 ring-admin-border placeholder:text-admin-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-admin-gold"
        placeholder="Enter rejection reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <AdminButton variant="secondary" onClick={onClose}>
          Cancel
        </AdminButton>
        <AdminButton
          variant="danger"
          onClick={() => {
            onConfirm(reason)
            setReason('')
          }}
        >
          Reject
        </AdminButton>
      </div>
    </AdminDialog>
  )
}

