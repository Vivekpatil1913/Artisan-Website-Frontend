import { useMemo } from 'react'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { SellerStatusBadge } from './SellerStatusBadge'
import { AdminButton } from '../../ui/AdminButton'
import { AdminTable } from '../../ui/AdminTable'

export function SellerTable({ rows, onOpen }) {
  const columns = useMemo(
    () => [
      { header: 'Seller', accessorKey: 'fullName' },
      { header: 'Email', accessorKey: 'email' },
      { header: 'Mobile', accessorKey: 'mobile' },
      {
        header: 'Status',
        accessorKey: 'sellerStatus',
        cell: ({ getValue }) => <SellerStatusBadge status={getValue()} />,
      },
      {
        header: 'Action',
        id: 'action',
        cell: ({ row }) => (
          <AdminButton variant="secondary" size="sm" onClick={() => onOpen(row.original)}>
            Review
          </AdminButton>
        ),
      },
    ],
    [onOpen],
  )
  const table = useReactTable({ data: rows, columns, getCoreRowModel: getCoreRowModel() })

  return (
    <AdminTable table={table} />
  )
}

