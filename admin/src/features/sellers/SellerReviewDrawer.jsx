import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SellerStatusBadge } from './SellerStatusBadge'
import { adminApi } from '../../services/adminApi'
import { X } from 'lucide-react'
import { AdminButton } from '../../ui/AdminButton'
import { AdminCard } from '../../ui/AdminCard'

const tabs = ['Personal Info', 'Shop Details', 'KYC & Bank', 'ASG Members', 'Activity Log']

function mask(value = '', visible = 4) {
  if (!value) return '-'
  const clean = String(value)
  const tail = clean.slice(-visible)
  return `${'*'.repeat(Math.max(0, clean.length - visible))}${tail}`
}

export function SellerReviewDrawer({ seller, onClose, onApprove, onReject, onSuspend, onReinstate }) {
  const [activeTab, setActiveTab] = useState(tabs[0])
  const sellerId = seller?.id
  const step1 = seller?.onboardingData?.step1 || {}
  const step2 = seller?.onboardingData?.step2 || {}
  const step3 = seller?.onboardingData?.step3 || {}
  const step4 = seller?.onboardingData?.step4 || {}

  const { data: activity } = useQuery({
    queryKey: ['seller-activity', sellerId],
    queryFn: () => adminApi.listSellerActivity({ sellerId }),
    enabled: Boolean(sellerId),
  })

  if (!seller) return null

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30">
      <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="sticky top-0 z-10 border-b border-admin-border bg-white/90 px-5 py-4 backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-heading text-xl font-semibold text-admin-primary">{seller.fullName}</h3>
              <div className="mt-2">
                <SellerStatusBadge status={seller.sellerStatus} />
              </div>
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
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                activeTab === tab ? 'bg-admin-primary text-white' : 'bg-admin-bg text-admin-text-secondary hover:bg-admin-bg/70'
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <AdminCard className="mt-4 p-4 text-sm">
          {activeTab === 'Personal Info' ? (
            <div className="grid gap-2 md:grid-cols-2">
              <p><span className="font-medium">Full Name:</span> {seller.fullName}</p>
              <p><span className="font-medium">Mobile:</span> {seller.mobile}</p>
              <p><span className="font-medium">Email:</span> {seller.email}</p>
              <p><span className="font-medium">Seller Type:</span> {step1.sellerType || '-'}</p>
              <p><span className="font-medium">District/State:</span> {step1.district || '-'} / {step1.state || '-'}</p>
              <p><span className="font-medium">Verification:</span> {step2.mobileVerified ? 'Mobile verified' : 'Mobile pending'} | {step2.emailVerified ? 'Email verified' : 'Email pending'}</p>
            </div>
          ) : null}

          {activeTab === 'Shop Details' ? (
            <div className="grid gap-2 md:grid-cols-2">
              <p><span className="font-medium">Shop Name:</span> {step3.shopName || '-'}</p>
              <p><span className="font-medium">Slug:</span> {step3.shopSlug || '-'}</p>
              <p className="md:col-span-2"><span className="font-medium">Bio:</span> {step3.shopBio || '-'}</p>
              <p><span className="font-medium">Craft Category:</span> {step1.craftCategory || '-'}</p>
              <p><span className="font-medium">Experience:</span> {step3.yearsExperience || '-'} years</p>
              <p><span className="font-medium">Monthly Capacity:</span> {step3.monthlyCapacity || '-'}</p>
              <div className="md:col-span-2 grid grid-cols-2 gap-2">
                <div className="rounded border p-2"><p className="text-xs text-slate-500">Logo</p><div className="mt-1 h-20 rounded bg-slate-100" /></div>
                <div className="rounded border p-2"><p className="text-xs text-slate-500">Banner</p><div className="mt-1 h-20 rounded bg-slate-100" /></div>
              </div>
            </div>
          ) : null}

          {activeTab === 'KYC & Bank' ? (
            <div className="space-y-2">
              <p><span className="font-medium">Aadhaar:</span> {mask(step4.aadhaarNumber)}</p>
              <p><span className="font-medium">PAN:</span> {mask(step4.panNumber)}</p>
              <p><span className="font-medium">Account Holder:</span> {step4.accountHolder || '-'}</p>
              <p><span className="font-medium">Bank Account:</span> {mask(step4.bankAccountNumber)}</p>
              <p><span className="font-medium">IFSC:</span> {step4.ifscCode || '-'}</p>
              <p><span className="font-medium">Bank Name:</span> {step4.bankName || '-'}</p>
              <div className="rounded bg-amber-50 p-2 text-xs text-amber-700">Verification warning: KYC documents should be cross-checked against entered details.</div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded border p-2"><p className="text-xs text-slate-500">Aadhaar Document</p><div className="mt-1 h-20 rounded bg-slate-100" /></div>
                <div className="rounded border p-2"><p className="text-xs text-slate-500">PAN Document</p><div className="mt-1 h-20 rounded bg-slate-100" /></div>
              </div>
            </div>
          ) : null}

          {activeTab === 'ASG Members' ? (
            <div>
              {(step3.members || []).length ? (
                <div className="space-y-2">
                  {(step3.members || []).map((m, idx) => (
                    <div key={`${m.email}-${idx}`} className="grid grid-cols-4 gap-2 rounded border p-2 text-xs">
                      <span>{m.name || '-'}</span><span>{m.role || '-'}</span><span>{m.phone || '-'}</span><span>{m.email || '-'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded border border-dashed p-3 text-xs text-slate-500">No ASG members. Individual artisan profile.</div>
              )}
            </div>
          ) : null}

          {activeTab === 'Activity Log' ? (
            <div className="space-y-2">
              {(activity?.rows || []).map((item) => (
                <div key={item.id} className="rounded border border-slate-200 p-2 text-xs">
                  <p className="font-semibold">{item.type}</p>
                  <p className="text-slate-600">{item.reason || 'No note'}</p>
                  <p className="text-slate-400">{new Date(item.at).toLocaleString()}</p>
                </div>
              ))}
            </div>
          ) : null}

          {seller.rejectionReason ? <p className="mt-2 rounded bg-red-50 p-2 text-xs text-red-700">Reason: {seller.rejectionReason}</p> : null}
        </AdminCard>

        </div>

        <div className="sticky bottom-0 z-10 border-t border-admin-border bg-white/90 px-5 py-4 backdrop-blur">
          <div className="flex flex-wrap justify-end gap-2">
          {seller.sellerStatus === 'pending_verification' ? (
            <>
              <AdminButton variant="danger" onClick={onReject}>
                Reject
              </AdminButton>
              <AdminButton variant="success" onClick={onApprove}>
                Approve
              </AdminButton>
            </>
          ) : null}
          {seller.sellerStatus === 'approved' ? (
            <AdminButton variant="secondary" onClick={onSuspend} className="ring-admin-purple/40 text-admin-purple hover:ring-admin-purple/60">
              Suspend
            </AdminButton>
          ) : null}
          {seller.sellerStatus === 'rejected' ? (
            <AdminButton variant="success" onClick={onApprove}>
              Reconsider & Approve
            </AdminButton>
          ) : null}
          {seller.sellerStatus === 'suspended' ? (
            <AdminButton variant="success" onClick={onReinstate}>
              Reinstate
            </AdminButton>
          ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

