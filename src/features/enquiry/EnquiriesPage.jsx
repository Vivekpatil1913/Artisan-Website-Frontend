import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { enquiryService } from '../../services/enquiry.service'

export default function EnquiriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['seller-enquiries'],
    queryFn: () => enquiryService.list(),
  })
  const [items, setItems] = useState([])

  const source = items.length ? items : (data?.data || [])
  const updateStatus = (id, status) =>
    setItems((prev) =>
      (prev.length ? prev : (data?.data || [])).map((item) => (item.id === id ? { ...item, status } : item)),
    )

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {isLoading ? <div className="text-sm text-text-secondary">Loading enquiries...</div> : null}
      {source.map((item) => (
        <article key={item.id} className="rounded-xl bg-white p-4 shadow-card">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">{item.buyer}</h3>
            <StatusBadge status={item.status} />
          </div>
          <p className="text-sm text-text-secondary">
            {item.product} | Qty: {item.qty != null ? item.qty : '—'}
          </p>
          <div className="mt-3 flex gap-2">
            <Button variant="secondary" onClick={() => updateStatus(item.id, 'accepted')}>
              Accept
            </Button>
            <Button variant="ghost" onClick={() => updateStatus(item.id, 'declined')}>
              Decline
            </Button>
          </div>
        </article>
      ))}
    </div>
  )
}
