import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { CheckCircle2, Inbox, MessageCircle } from 'lucide-react'
import { adminApi } from '../../services/adminApi'
import { AdminBadge } from '../../ui/AdminBadge'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminDialog } from '../../ui/AdminDialog'
import { AdminLabel } from '../../ui/AdminInput'

function ticketTone(status) {
  if (status === 'resolved') return 'success'
  if (status === 'in_progress') return 'purple'
  return 'gold'
}

function StatMini({ icon: Icon, label, value }) {
  return (
    <AdminCard className="p-4 ring-1 ring-admin-border/60">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-admin-text-secondary">{label}</p>
          <p className="mt-2 font-heading text-2xl font-semibold text-admin-primary">{value}</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-admin-bg text-admin-primary ring-1 ring-admin-border/50">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </AdminCard>
  )
}

function formatWhen(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  } catch {
    return String(iso || '—')
  }
}

export default function AdminSupportPage() {
  const queryClient = useQueryClient()
  const [viewRow, setViewRow] = useState(null)
  const [replyRow, setReplyRow] = useState(null)
  const [replyText, setReplyText] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-support'],
    queryFn: () => adminApi.listTickets({ pageSize: 50 }),
  })

  const rows = data?.rows || []

  const stats = useMemo(() => {
    const total = rows.length
    const open = rows.filter((r) => r.status === 'open' || r.status === 'in_progress').length
    const resolved = rows.filter((r) => r.status === 'resolved').length
    return { total, open, resolved }
  }, [rows])

  const updateTicket = useMutation({
    mutationFn: ({ id, patch }) => adminApi.updateTicket({ id, patch }),
    onSuccess: () => {
      toast.success('Ticket updated')
      queryClient.invalidateQueries({ queryKey: ['admin-support'] })
      setReplyRow(null)
      setReplyText('')
      setViewRow(null)
    },
    onError: (e) => toast.error(e?.message || 'Update failed'),
  })

  const openReply = (row) => {
    setReplyRow(row)
    setReplyText(row.lastReply ? '' : '')
  }

  const sendReply = () => {
    const body = replyText.trim()
    if (body.length < 2) {
      toast.error('Please enter a short reply')
      return
    }
    if (!replyRow) return
    updateTicket.mutate({
      id: replyRow.id,
      patch: {
        lastReply: body,
        status: 'in_progress',
      },
    })
  }

  const closeTicket = (row) => {
    updateTicket.mutate({ id: row.id, patch: { status: 'resolved' } })
  }

  return (
    <div className="space-y-5">
      <AdminCard className="p-4 sm:p-5">
        <AdminCardHeader title="Support" subtitle="Lightweight ticket queue for customer and seller issues." />
      </AdminCard>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-admin-bg ring-1 ring-admin-border/50" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <StatMini icon={Inbox} label="Total tickets" value={String(stats.total)} />
          <StatMini icon={MessageCircle} label="Open" value={String(stats.open)} />
          <StatMini icon={CheckCircle2} label="Resolved" value={String(stats.resolved)} />
        </div>
      )}

      <AdminCard className="overflow-hidden p-0">
        <div className="border-b border-admin-border/60 px-4 py-3 sm:px-5">
          <h3 className="font-heading text-sm font-semibold text-admin-primary">Tickets</h3>
        </div>
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-admin-bg" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-admin-bg text-xs font-semibold uppercase tracking-wide text-admin-text-secondary">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Ticket</th>
                  <th className="px-4 py-3 sm:px-5">User</th>
                  <th className="px-4 py-3 sm:px-5">Subject</th>
                  <th className="px-4 py-3 sm:px-5">Status</th>
                  <th className="px-4 py-3 sm:px-5">Date</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border/60">
                {rows.map((row, idx) => (
                  <tr key={row.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-admin-bg/25'}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-admin-text sm:px-5">{row.id}</td>
                    <td className="px-4 py-3 font-medium text-admin-text sm:px-5">{row.userName}</td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-admin-text sm:px-5">{row.subject}</td>
                    <td className="px-4 py-3 sm:px-5">
                      <AdminBadge tone={ticketTone(row.status)}>{row.status.replace('_', ' ')}</AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-xs text-admin-text-secondary sm:px-5">{formatWhen(row.createdAt)}</td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <AdminButton type="button" variant="secondary" size="sm" onClick={() => setViewRow(row)}>
                          View
                        </AdminButton>
                        <AdminButton type="button" variant="secondary" size="sm" onClick={() => openReply(row)}>
                          Reply
                        </AdminButton>
                        <AdminButton
                          type="button"
                          size="sm"
                          disabled={row.status === 'resolved'}
                          loading={
                            updateTicket.isPending &&
                            updateTicket.variables?.id === row.id &&
                            updateTicket.variables?.patch?.status === 'resolved'
                          }
                          onClick={() => closeTicket(row)}
                        >
                          Close
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <AdminDialog open={Boolean(viewRow)} onClose={() => setViewRow(null)} title="Ticket" description={viewRow?.id}>
        {viewRow ? (
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-admin-text-secondary">User: </span>
              <span className="font-medium text-admin-text">{viewRow.userName}</span>
            </p>
            <p>
              <span className="text-admin-text-secondary">Subject: </span>
              {viewRow.subject}
            </p>
            <p>
              <span className="text-admin-text-secondary">Status: </span>
              <AdminBadge tone={ticketTone(viewRow.status)}>{viewRow.status.replace('_', ' ')}</AdminBadge>
            </p>
            {viewRow.lastReply ? (
              <div className="rounded-xl bg-admin-bg p-3 ring-1 ring-admin-border/50">
                <p className="text-xs font-semibold uppercase text-admin-text-secondary">Last reply</p>
                <p className="mt-1 text-admin-text">{viewRow.lastReply}</p>
              </div>
            ) : null}
            <AdminButton
              type="button"
              variant="secondary"
              className="w-full"
              disabled={viewRow.status === 'resolved'}
              onClick={() => {
                const r = viewRow
                setViewRow(null)
                openReply(r)
              }}
            >
              Reply in modal
            </AdminButton>
          </div>
        ) : null}
      </AdminDialog>

      <AdminDialog open={Boolean(replyRow)} onClose={() => setReplyRow(null)} title="Reply to ticket" description={replyRow?.id}>
        {replyRow ? (
          <div className="space-y-3">
            <AdminLabel htmlFor="ticket-reply">Message</AdminLabel>
            <textarea
              id="ticket-reply"
              rows={4}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="w-full rounded-xl border-0 bg-white px-3 py-2 text-sm text-admin-text ring-1 ring-admin-border placeholder:text-admin-text-secondary/70 focus:outline-none focus:ring-2 focus:ring-admin-purple/30"
              placeholder="Write a brief internal / customer-facing note…"
            />
            <div className="flex justify-end gap-2">
              <AdminButton type="button" variant="secondary" onClick={() => setReplyRow(null)}>
                Cancel
              </AdminButton>
              <AdminButton type="button" loading={updateTicket.isPending && Boolean(replyRow)} onClick={sendReply}>
                Send reply
              </AdminButton>
            </div>
          </div>
        ) : null}
      </AdminDialog>
    </div>
  )
}
