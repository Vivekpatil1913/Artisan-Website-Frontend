import { useMemo } from 'react'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { AdminTable } from '../../ui/AdminTable'
import { EnquiryStatusBadge } from './EnquiryStatusBadge'
import { EnquiryPriorityBadge } from './EnquiryPriorityBadge'
import { EnquiryRowActions } from './EnquiryRowActions'

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return String(iso)
  }
}

export function EnquiryTable({ rows, onView, onMarkResolved, onCloseTicket, onDelete }) {
  const columns = useMemo(
    () => [
      { header: 'Enquiry ID', accessorKey: 'id', cell: ({ getValue }) => <span className="font-mono text-xs font-semibold">{getValue()}</span> },
      { header: 'Customer', accessorKey: 'customerName', cell: ({ row }) => <span className="font-medium">{row.original.customerName}</span> },
      { header: 'Product', accessorKey: 'productName', cell: ({ getValue }) => <span className="max-w-[140px] truncate block">{getValue()}</span> },
      { header: 'Seller', accessorKey: 'sellerName', cell: ({ getValue }) => <span className="max-w-[120px] truncate block">{getValue()}</span> },
      { header: 'Subject', accessorKey: 'subject', cell: ({ getValue }) => <span className="max-w-[160px] truncate block">{getValue()}</span> },
      {
        header: 'Preview',
        accessorKey: 'messagePreview',
        cell: ({ getValue }) => <span className="max-w-[200px] truncate text-admin-text-secondary">{getValue()}</span>,
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ getValue }) => <EnquiryStatusBadge status={getValue()} />,
      },
      {
        header: 'Priority',
        accessorKey: 'priority',
        cell: ({ getValue }) => <EnquiryPriorityBadge priority={getValue()} />,
      },
      {
        header: 'Date',
        accessorKey: 'createdAt',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-xs text-admin-text-secondary">{formatDate(getValue())}</span>,
      },
      {
        header: 'Actions',
        id: 'actions',
        cell: ({ row }) => (
          <EnquiryRowActions
            row={row.original}
            onView={onView}
            onMarkResolved={onMarkResolved}
            onCloseTicket={onCloseTicket}
            onDelete={onDelete}
          />
        ),
      },
    ],
    [onView, onMarkResolved, onCloseTicket, onDelete],
  )

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return <AdminTable table={table} />
}
