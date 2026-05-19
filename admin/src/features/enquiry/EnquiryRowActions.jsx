import { useEffect, useRef, useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { AdminButton } from '../../ui/AdminButton'

export function EnquiryRowActions({ row, onView, onMarkResolved, onCloseTicket, onDelete }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const run = (fn) => {
    setOpen(false)
    fn(row)
  }

  return (
    <div className="relative flex items-center gap-1" ref={ref}>
      <AdminButton type="button" variant="secondary" size="sm" onClick={() => onView(row)}>
        View
      </AdminButton>
      <div className="relative">
        <AdminButton
          type="button"
          variant="secondary"
          size="sm"
          className="px-2"
          aria-label="More actions"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <MoreHorizontal className="h-4 w-4" />
        </AdminButton>
        {open ? (
          <div className="absolute right-0 z-30 mt-1 min-w-[180px] rounded-xl border border-admin-border bg-white py-1 shadow-lg ring-1 ring-black/5">
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-sm text-admin-text hover:bg-admin-bg"
              onClick={() => run(onMarkResolved)}
            >
              Mark resolved
            </button>
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-sm text-admin-text hover:bg-admin-bg"
              onClick={() => run(onCloseTicket)}
            >
              Close ticket
            </button>
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-sm text-admin-danger hover:bg-[#F4DDDA]/50"
              onClick={() => run(onDelete)}
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
