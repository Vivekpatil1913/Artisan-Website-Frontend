import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { X, FileText, Paperclip } from 'lucide-react'
import { adminApi } from '../../services/adminApi'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard } from '../../ui/AdminCard'
import { AdminDialog } from '../../ui/AdminDialog'
import { AdminLabel, AdminSelect } from '../../ui/AdminInput'
import { EnquiryStatusBadge } from './EnquiryStatusBadge'
import { EnquiryPriorityBadge } from './EnquiryPriorityBadge'
import { ENQUIRY_PRIORITY_OPTIONS, ENQUIRY_STATUS_OPTIONS } from './enquiryConstants'

const STATUS_EDIT = ENQUIRY_STATUS_OPTIONS.filter((o) => o.value)
const PRIORITY_EDIT = ENQUIRY_PRIORITY_OPTIONS.filter((o) => o.value)

function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-admin-text-secondary">{label}</p>
      <div className="mt-1 text-sm text-admin-text">{children}</div>
    </div>
  )
}

export function EnquiryDetailDrawer({ enquiryId, onClose, adminUser }) {
  const queryClient = useQueryClient()
  const [reply, setReply] = useState('')
  const [internalNotes, setInternalNotes] = useState('')
  const [draftStatus, setDraftStatus] = useState('')
  const [draftPriority, setDraftPriority] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data: enquiry, isLoading, isError, error } = useQuery({
    queryKey: ['admin-enquiry-detail', enquiryId],
    queryFn: () => adminApi.getEnquiryById(enquiryId),
    enabled: Boolean(enquiryId),
  })

  useEffect(() => {
    if (!enquiry) return
    setDraftStatus(enquiry.status)
    setDraftPriority(enquiry.priority)
    setInternalNotes(enquiry.internalNotes || '')
    setReply('')
  }, [enquiryId, enquiry?.id, enquiry?.status, enquiry?.priority, enquiry?.internalNotes])

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-enquiries'] })
    queryClient.invalidateQueries({ queryKey: ['admin-enquiry-detail', enquiryId] })
  }

  const updateMutation = useMutation({
    mutationFn: (patch) => adminApi.updateEnquiry({ id: enquiryId, patch }),
    onSuccess: () => {
      toast.success('Enquiry updated')
      invalidate()
    },
    onError: (e) => toast.error(e?.message || 'Update failed'),
  })

  const replyMutation = useMutation({
    mutationFn: (payload) => adminApi.appendEnquiryReply(payload),
    onSuccess: () => {
      toast.success('Reply sent')
      setReply('')
      invalidate()
    },
    onError: (e) => toast.error(e?.message || 'Could not send reply'),
  })

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteEnquiry(enquiryId),
    onSuccess: () => {
      toast.success('Enquiry deleted')
      invalidate()
      setDeleteOpen(false)
      onClose()
    },
    onError: (e) => toast.error(e?.message || 'Delete failed'),
  })

  if (!enquiryId) return null

  const handleSaveMeta = () => {
    updateMutation.mutate({
      status: draftStatus,
      priority: draftPriority,
      internalNotes: internalNotes.trim(),
    })
  }

  const handleSendReply = () => {
    const body = reply.trim()
    if (body.length < 3) {
      toast.error('Reply must be at least 3 characters')
      return
    }
    replyMutation.mutate({
      id: enquiryId,
      body,
      adminName: adminUser?.name,
      status: draftStatus,
      internalNotes: internalNotes.trim() || undefined,
    })
  }

  const quickStatus = (status) => {
    setDraftStatus(status)
    updateMutation.mutate({ status })
  }

  return (
    <>
      <div className="fixed inset-0 z-40 flex justify-end bg-black/35" onClick={onClose} role="presentation">
        <div
          className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-drawer-title"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 z-10 border-b border-admin-border bg-white/95 px-5 py-4 backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 id="enquiry-drawer-title" className="truncate font-heading text-xl font-semibold text-admin-primary">
                  {isLoading ? 'Loading…' : enquiry?.subject || 'Enquiry'}
                </h3>
                {!isLoading && enquiry ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-admin-text-secondary">{enquiry.id}</span>
                    <EnquiryStatusBadge status={enquiry.status} />
                    <EnquiryPriorityBadge priority={enquiry.priority} />
                  </div>
                ) : null}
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
            <div className="mt-3 flex flex-wrap gap-2">
              <AdminButton
                type="button"
                size="sm"
                variant="success"
                disabled={!enquiry || enquiry.status === 'resolved'}
                loading={updateMutation.isPending}
                onClick={() => quickStatus('resolved')}
              >
                Mark resolved
              </AdminButton>
              <AdminButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={!enquiry || enquiry.status === 'closed'}
                loading={updateMutation.isPending}
                onClick={() => quickStatus('closed')}
              >
                Close ticket
              </AdminButton>
              <AdminButton type="button" size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
                Delete
              </AdminButton>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-admin-bg" />
                ))}
              </div>
            ) : null}
            {isError ? (
              <AdminCard className="border-admin-danger/30 bg-[#F4DDDA]/30 p-4 text-sm text-admin-danger">
                {error?.message || 'Could not load enquiry.'}
              </AdminCard>
            ) : null}
            {!isLoading && enquiry === null && !isError ? (
              <AdminCard className="p-6 text-center text-sm text-admin-text-secondary">This enquiry no longer exists.</AdminCard>
            ) : null}
            {!isLoading && enquiry ? (
              <div className="space-y-4">
                <AdminCard className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-admin-text-secondary">Customer</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Name">{enquiry.customerName}</Field>
                    <Field label="Email">{enquiry.customerEmail || '—'}</Field>
                    <Field label="Phone">{enquiry.customerPhone || '—'}</Field>
                  </div>
                </AdminCard>

                <AdminCard className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-admin-text-secondary">Product & seller</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Product">{enquiry.productName}</Field>
                    <Field label="Product ID">{enquiry.productId || '—'}</Field>
                    <Field label="Seller">{enquiry.sellerName}</Field>
                    <Field label="Assigned">{enquiry.assignedAdminName || 'Unassigned'}</Field>
                  </div>
                </AdminCard>

                <AdminCard className="p-4">
                  <div className="flex items-center gap-2 text-admin-primary">
                    <FileText className="h-4 w-4" />
                    <p className="text-sm font-semibold">Message</p>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-admin-text">{enquiry.message}</p>
                </AdminCard>

                <AdminCard className="p-4">
                  <div className="flex items-center gap-2 text-admin-primary">
                    <Paperclip className="h-4 w-4" />
                    <p className="text-sm font-semibold">Attachments</p>
                  </div>
                  {enquiry.attachments?.length ? (
                    <ul className="mt-2 space-y-1 text-sm">
                      {enquiry.attachments.map((a) => (
                        <li key={a.id}>
                          <a href={a.url || '#'} className="text-admin-purple underline-offset-2 hover:underline">
                            {a.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-admin-text-secondary">No attachments</p>
                  )}
                </AdminCard>

                <AdminCard className="p-4">
                  <p className="text-sm font-semibold text-admin-primary">Conversation</p>
                  <div className="relative mt-4 space-y-4 border-l-2 border-admin-border pl-4">
                    {(enquiry.conversationHistory || []).map((msg) => (
                      <div key={msg.id} className="relative">
                        <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-admin-gold ring-4 ring-white" />
                        <p className="text-xs font-semibold text-admin-text-secondary">
                          {msg.authorName}{' '}
                          <span className="font-normal text-admin-text-secondary/80">
                            · {msg.authorType === 'admin' ? 'Admin' : 'Customer'}
                          </span>
                        </p>
                        <p className="mt-1 text-sm text-admin-text">{msg.body}</p>
                        <p className="mt-0.5 text-[11px] text-admin-text-secondary/80">
                          {new Date(msg.at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </AdminCard>

                <AdminCard className="p-4">
                  <p className="text-sm font-semibold text-admin-primary">Update & reply</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <AdminLabel htmlFor="enq-drawer-status">Status</AdminLabel>
                      <AdminSelect
                        id="enq-drawer-status"
                        className="mt-1"
                        value={draftStatus}
                        onChange={(e) => setDraftStatus(e.target.value)}
                      >
                        {STATUS_EDIT.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </AdminSelect>
                    </div>
                    <div>
                      <AdminLabel htmlFor="enq-drawer-priority">Priority</AdminLabel>
                      <AdminSelect
                        id="enq-drawer-priority"
                        className="mt-1"
                        value={draftPriority}
                        onChange={(e) => setDraftPriority(e.target.value)}
                      >
                        {PRIORITY_EDIT.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </AdminSelect>
                    </div>
                  </div>
                  <div className="mt-3">
                    <AdminLabel htmlFor="enq-internal">Internal notes</AdminLabel>
                    <textarea
                      id="enq-internal"
                      rows={3}
                      className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2 text-sm text-admin-text ring-1 ring-admin-border placeholder:text-admin-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-admin-purple/30"
                      placeholder="Visible only to admins…"
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                    />
                  </div>
                  <div className="mt-3">
                    <AdminLabel htmlFor="enq-reply">Reply to customer</AdminLabel>
                    <textarea
                      id="enq-reply"
                      rows={4}
                      className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2 text-sm text-admin-text ring-1 ring-admin-border placeholder:text-admin-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-admin-purple/30"
                      placeholder="Write your response…"
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <AdminButton
                      type="button"
                      variant="secondary"
                      loading={updateMutation.isPending}
                      onClick={handleSaveMeta}
                    >
                      Save changes
                    </AdminButton>
                    <AdminButton type="button" loading={replyMutation.isPending} onClick={handleSendReply}>
                      Send reply
                    </AdminButton>
                  </div>
                  <p className="mt-2 text-xs text-admin-text-secondary">
                    Created {new Date(enquiry.createdAt).toLocaleString()} · Updated {new Date(enquiry.updatedAt).toLocaleString()}
                  </p>
                </AdminCard>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <AdminDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete enquiry?"
        description="This removes the enquiry from the queue. This action cannot be undone in the demo store."
      >
        <div className="flex justify-end gap-2">
          <AdminButton type="button" variant="secondary" onClick={() => setDeleteOpen(false)}>
            Cancel
          </AdminButton>
          <AdminButton type="button" variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate()}>
            Delete
          </AdminButton>
        </div>
      </AdminDialog>
    </>
  )
}
