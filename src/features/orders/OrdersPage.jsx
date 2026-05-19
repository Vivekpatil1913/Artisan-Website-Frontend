import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ConfirmDialog } from '../../components/dialogs/ConfirmDialog'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { DataTable } from '../../components/tables/DataTable'
import { orderService } from '../../services/order.service'

export default function OrdersPage() {
  const [open, setOpen] = useState(false)
  const { data, isLoading } = useQuery({
    queryKey: ['seller-orders'],
    queryFn: () => orderService.list(),
  })
  const columns = [
    { key: 'id', title: 'Order ID' },
    { key: 'customer', title: 'Customer' },
    { key: 'amount', title: 'Amount', render: (row) => `Rs ${row.amount}` },
    { key: 'status', title: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      title: 'Action',
      render: () => (
        <button className="rounded border px-2 py-1" onClick={() => setOpen(true)}>
          Move Status
        </button>
      ),
    },
  ]

  return (
    <>
      {isLoading ? <div className="mb-2 text-sm text-text-secondary">Loading orders...</div> : null}
      <DataTable columns={columns} rows={data?.data || []} />
      <ConfirmDialog
        open={open}
        title="Move order to next status?"
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </>
  )
}
