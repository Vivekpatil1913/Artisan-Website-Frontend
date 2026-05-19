import { useState } from 'react'
import { AdminDialog } from '../../ui/AdminDialog'
import { AdminButton } from '../../ui/AdminButton'

export function RequestInfoDialog({ open, onClose, onConfirm }) {
  const [note, setNote] = useState('')
  if (!open) return null
  return (
    <AdminDialog
      open={open}
      onClose={onClose}
      title="Request more information"
      description="Ask the seller to update details or upload missing documents."
    >
      <textarea
        className="min-h-28 w-full rounded-xl bg-white px-3 py-2 text-sm text-admin-text ring-1 ring-admin-border placeholder:text-admin-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-admin-gold"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Explain what seller must update"
      />
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <AdminButton variant="secondary" onClick={onClose}>
          Cancel
        </AdminButton>
        <AdminButton variant="warning" onClick={() => onConfirm(note)}>
          Send Request
        </AdminButton>
      </div>
    </AdminDialog>
  )
}

