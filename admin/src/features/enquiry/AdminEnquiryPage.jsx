import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { adminApi } from '../../services/adminApi'
import { useAdminAuth } from '../../context/useAdminAuth'
import { AdminCard, AdminCardHeader } from '../../ui/AdminCard'
import { AdminButton } from '../../ui/AdminButton'
import { EnquiryFiltersBar } from './EnquiryFiltersBar'
import { EnquiryTable } from './EnquiryTable'
import { EnquiryDetailDrawer } from './EnquiryDetailDrawer'
import { AdminDialog } from '../../ui/AdminDialog'

function parseSort(sortValue) {
  const [sortBy, sortDir] = String(sortValue || 'createdAt:desc').split(':')
  return { sortBy: sortBy || 'createdAt', sortDir: sortDir === 'asc' ? 'asc' : 'desc' }
}

function exportEnquiriesCsv(rows) {
  const header = [
    'id',
    'customerName',
    'productName',
    'sellerName',
    'subject',
    'status',
    'priority',
    'createdAt',
  ].join(',')
  const body = rows
    .map((r) =>
      [
        r.id,
        `"${String(r.customerName || '').replace(/"/g, '""')}"`,
        `"${String(r.productName || '').replace(/"/g, '""')}"`,
        `"${String(r.sellerName || '').replace(/"/g, '""')}"`,
        `"${String(r.subject || '').replace(/"/g, '""')}"`,
        r.status,
        r.priority,
        r.createdAt,
      ].join(','),
    )
    .join('\n')
  const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `enquiries-${Date.now()}.csv`
  link.click()
  URL.revokeObjectURL(url)
  toast.success('Export started')
}

export default function AdminEnquiryPage() {
  const queryClient = useQueryClient()
  const { adminUser } = useAdminAuth()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortValue, setSortValue] = useState('createdAt:desc')
  const [page, setPage] = useState(1)
  const [detailId, setDetailId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { sortBy, sortDir } = useMemo(() => parseSort(sortValue), [sortValue])

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: 10,
      search,
      status,
      priority,
      dateFrom,
      dateTo,
      sortBy,
      sortDir,
    }),
    [page, search, status, priority, dateFrom, dateTo, sortBy, sortDir],
  )

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-enquiries', queryParams],
    queryFn: () => adminApi.listEnquiries(queryParams),
  })

  const invalidateList = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-enquiries'] })
  }

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, patch }) => adminApi.updateEnquiry({ id, patch }),
    onSuccess: (_, v) => {
      toast.success(v.patch.status === 'closed' ? 'Ticket closed' : 'Marked resolved')
      invalidateList()
    },
    onError: (e) => toast.error(e?.message || 'Update failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.deleteEnquiry(id),
    onSuccess: (_, deletedId) => {
      toast.success('Enquiry deleted')
      setDeleteTarget(null)
      setDetailId((current) => (current === deletedId ? null : current))
      invalidateList()
    },
    onError: (e) => toast.error(e?.message || 'Delete failed'),
  })

  const rows = data?.rows || []
  const totalPages = data?.totalPages || 1

  const clearFilters = () => {
    setSearch('')
    setStatus('')
    setPriority('')
    setDateFrom('')
    setDateTo('')
    setSortValue('createdAt:desc')
    setPage(1)
  }

  const handleExport = async () => {
    try {
      const res = await adminApi.listEnquiries({
        ...queryParams,
        page: 1,
        pageSize: 500,
      })
      exportEnquiriesCsv(res?.rows || [])
    } catch {
      toast.error('Export failed')
    }
  }

  const openDetail = (row) => setDetailId(row.id)
  return (
    <div className="space-y-4">
      <AdminCard className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <AdminCardHeader
            title="Enquiry management"
            subtitle="Review buyer enquiries, respond to customers, and track resolution across sellers and products."
          />
          <div className="flex flex-wrap gap-2 sm:shrink-0">
            <AdminButton
              type="button"
              variant="secondary"
              size="sm"
              loading={isFetching && !isLoading}
              onClick={() => refetch()}
            >
              Refresh
            </AdminButton>
            <AdminButton type="button" variant="secondary" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4" aria-hidden />
              Export CSV
            </AdminButton>
          </div>
        </div>
      </AdminCard>

      <EnquiryFiltersBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        status={status}
        onStatusChange={(v) => {
          setStatus(v)
          setPage(1)
        }}
        priority={priority}
        onPriorityChange={(v) => {
          setPriority(v)
          setPage(1)
        }}
        dateFrom={dateFrom}
        onDateFromChange={(v) => {
          setDateFrom(v)
          setPage(1)
        }}
        dateTo={dateTo}
        onDateToChange={(v) => {
          setDateTo(v)
          setPage(1)
        }}
        sortValue={sortValue}
        onSortChange={(v) => {
          setSortValue(v)
          setPage(1)
        }}
        onClear={clearFilters}
      />

      {isError ? (
        <AdminCard className="border-admin-danger/30 bg-[#F4DDDA]/25 p-4 text-sm text-admin-danger">
          {error?.message || 'Failed to load enquiries.'}
        </AdminCard>
      ) : null}

      {isLoading ? (
        <AdminCard className="overflow-hidden p-0">
          <div className="space-y-0 divide-y divide-admin-border/60">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex gap-4 px-4 py-4">
                <div className="h-4 flex-1 animate-pulse rounded bg-admin-bg" />
                <div className="h-4 w-24 animate-pulse rounded bg-admin-bg" />
                <div className="h-4 w-20 animate-pulse rounded bg-admin-bg" />
              </div>
            ))}
          </div>
        </AdminCard>
      ) : null}

      {!isLoading && !isError && rows.length === 0 ? (
        <AdminCard className="p-10 text-center">
          <p className="font-heading text-lg font-semibold text-admin-primary">No enquiries match your filters</p>
          <p className="mt-2 text-sm text-admin-text-secondary">
            Try clearing filters or widening the date range. New buyer enquiries will appear here.
          </p>
          <AdminButton type="button" variant="secondary" className="mt-4" onClick={clearFilters}>
            Clear filters
          </AdminButton>
        </AdminCard>
      ) : null}

      {!isLoading && !isError && rows.length > 0 ? (
        <>
          <EnquiryTable
            rows={rows}
            onView={openDetail}
            onMarkResolved={(row) => updateStatusMutation.mutate({ id: row.id, patch: { status: 'resolved' } })}
            onCloseTicket={(row) => updateStatusMutation.mutate({ id: row.id, patch: { status: 'closed' } })}
            onDelete={(row) => setDeleteTarget(row)}
          />
          <AdminCard className="p-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-admin-text-secondary">
                Page <span className="font-semibold text-admin-text">{data?.page || page}</span> of {totalPages} ·{' '}
                <span className="font-semibold text-admin-text">{data?.total ?? rows.length}</span> total
              </p>
              <div className="flex gap-2">
                <AdminButton type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Previous
                </AdminButton>
                <AdminButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </AdminButton>
              </div>
            </div>
          </AdminCard>
        </>
      ) : null}

      {detailId ? (
        <EnquiryDetailDrawer enquiryId={detailId} onClose={() => setDetailId(null)} adminUser={adminUser} />
      ) : null}

      <AdminDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete enquiry?"
        description={`Remove ${deleteTarget?.id || ''} from the queue? This cannot be undone in the demo store.`}
      >
        <div className="flex justify-end gap-2">
          <AdminButton type="button" variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </AdminButton>
          <AdminButton
            type="button"
            variant="danger"
            loading={deleteMutation.isPending}
            onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
          >
            Delete
          </AdminButton>
        </div>
      </AdminDialog>
    </div>
  )
}
