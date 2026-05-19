import { useState } from 'react'
import { Button } from '../../components/ui/Button'

export default function ProfilePage() {
  const [team, setTeam] = useState([{ name: 'Rutuja', role: 'Owner' }])

  return (
    <div className="space-y-4">
      <section className="rounded-xl bg-white p-4 shadow-card">
        <h3 className="mb-2 font-semibold">Shop Profile</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <input className="rounded border border-border-gray px-3 py-2" defaultValue="Rutuja Crafts" />
          <input className="rounded border border-border-gray px-3 py-2" defaultValue="Mumbai" />
          <input className="rounded border border-border-gray px-3 py-2" defaultValue="SBI 123456" />
          <input className="rounded border border-border-gray px-3 py-2" type="file" />
        </div>
        <Button className="mt-3">Save</Button>
      </section>

      <section className="rounded-xl bg-white p-4 shadow-card">
        <h3 className="mb-2 font-semibold">Team Members</h3>
        {team.map((member, index) => (
          <div key={index} className="mb-2 flex gap-2">
            <input
              className="rounded border border-border-gray px-2 py-1"
              value={member.name}
              onChange={(e) =>
                setTeam((prev) =>
                  prev.map((item, idx) =>
                    idx === index ? { ...item, name: e.target.value } : item,
                  ),
                )
              }
            />
            <input
              className="rounded border border-border-gray px-2 py-1"
              value={member.role}
              onChange={(e) =>
                setTeam((prev) =>
                  prev.map((item, idx) =>
                    idx === index ? { ...item, role: e.target.value } : item,
                  ),
                )
              }
            />
          </div>
        ))}
        <Button variant="ghost" onClick={() => setTeam((prev) => [...prev, { name: '', role: '' }])}>
          Add Member
        </Button>
      </section>
    </div>
  )
}
