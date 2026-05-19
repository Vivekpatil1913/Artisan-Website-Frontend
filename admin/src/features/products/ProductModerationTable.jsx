import { useMemo } from 'react'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { ProductStatusBadge } from './ProductStatusBadge'
import { AdminButton } from '../../ui/AdminButton'
import { AdminTable } from '../../ui/AdminTable'

export function ProductModerationTable({ rows, onOpen }) {
  const columns = useMemo(
    () => [
      { header: 'Product', accessorKey: 'name' },
      { header: 'Category', accessorKey: 'category' },
      { header: 'Price', accessorKey: 'price', cell: ({ getValue }) => `Rs ${getValue()}` },
      { header: 'Seller', accessorKey: 'sellerId' },
      { header: 'Status', accessorKey: 'moderationStatus', cell: ({ getValue }) => <ProductStatusBadge status={getValue()} /> },
      {
        header: 'Action',
        id: 'act',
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

