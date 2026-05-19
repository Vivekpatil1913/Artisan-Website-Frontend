import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '../../components/ui/Button'
import { supportService } from '../../services/support.service'

const faqs = [
  {
    question: 'How payout works?',
    answer: 'Payout is processed weekly based on delivered orders.',
  },
  {
    question: 'How to edit GST?',
    answer: 'Go to profile and update your tax details.',
  },
]

export default function SupportPage() {
  const [subject, setSubject] = useState('')
  const { data, isLoading } = useQuery({
    queryKey: ['seller-support-tickets'],
    queryFn: () => supportService.list(),
  })
  const [tickets, setTickets] = useState([])
  const [expanded, setExpanded] = useState(null)
  const list = tickets.length ? tickets : (data?.data || [])

  return (
    <div className="space-y-4">
      <section className="rounded-xl bg-white p-4 shadow-card">
        <h3 className="mb-2 font-semibold">Create Ticket</h3>
        <div className="grid gap-2">
          <input
            className="rounded border border-border-gray px-3 py-2"
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <Button
            onClick={() => {
              if (!subject.trim()) return
              setTickets((prev) => [{ subject, status: 'open' }, ...(prev.length ? prev : (data?.data || []))])
              setSubject('')
            }}
          >
            Submit
          </Button>
        </div>
      </section>

      <section className="rounded-xl bg-white p-4 shadow-card">
        <h3 className="mb-2 font-semibold">Ticket List</h3>
        {isLoading ? <div className="text-sm text-text-secondary">Loading tickets...</div> : null}
        {list.map((ticket, idx) => (
          <div key={idx} className="flex items-center justify-between border-b border-border-gray py-2">
            <span>{ticket.subject}</span>
            <span className="text-xs">{ticket.status}</span>
          </div>
        ))}
      </section>

      <section className="rounded-xl bg-white p-4 shadow-card">
        <h3 className="mb-2 font-semibold">FAQs</h3>
        {faqs.map((item, idx) => (
          <button
            key={item.question}
            className="mb-2 w-full rounded border border-border-gray p-2 text-left"
            onClick={() => setExpanded((prev) => (prev === idx ? null : idx))}
          >
            <p className="font-medium">{item.question}</p>
            {expanded === idx && (
              <p className="text-sm text-text-secondary">{item.answer}</p>
            )}
          </button>
        ))}
      </section>
    </div>
  )
}
