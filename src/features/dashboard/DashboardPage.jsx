import { useNavigate } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { RevenueChart } from '../../components/charts/RevenueChart'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { enquiries, kpis, orders, revenueData } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'
import { ApprovalBanner } from '../../components/ui/ApprovalBanner'
import { LockedModuleCard } from '../../components/ui/LockedModuleCard'
import { Button } from '../../components/ui/Button'
import { VerificationPendingCard } from '../../components/ui/VerificationPendingCard'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { sellerStatus, onboardingStep, profileCompleted, user } = useAuth()

  const isApproved = sellerStatus === 'approved'

  if (!isApproved) {
    const current = Math.max(1, onboardingStep || 1)
    const percent = profileCompleted ? 100 : Math.round(((current - 1) / 4) * 100)
    const done = (step) => (profileCompleted ? true : current > step)

    return (
      <div className="space-y-5">
        <ApprovalBanner sellerStatus={sellerStatus} referenceId={user?.referenceId} />

        {sellerStatus === 'pending_verification' ? (
          <VerificationPendingCard
            referenceId={user?.referenceId}
            estimatedApprovalTime={user?.estimatedApprovalTime}
          />
        ) : null}

        <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-navy">
                Account completion progress
              </div>
              <div className="mt-1 text-xs text-text-secondary">
                Complete the setup wizard to submit for approval.
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-navy">{percent}%</div>
              <div className="text-xs text-text-secondary">Completed</div>
            </div>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-light-gray">
            <div
              className="h-full bg-gold"
              style={{ width: `${percent}%` }}
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-light-gray/30 p-3">
              <div className="text-xs font-semibold text-text-secondary">
                Setup checklist
              </div>
              <div className="mt-2 space-y-2">
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  {done(1) ? (
                    <CheckCircle2 className="text-success" size={16} />
                  ) : (
                    <span className="inline-block h-4 w-4 rounded-full border border-border-gray" />
                  )}
                  Step 1: Seller Type & Craft
                </div>
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  {done(2) ? (
                    <CheckCircle2 className="text-success" size={16} />
                  ) : (
                    <span className="inline-block h-4 w-4 rounded-full border border-border-gray" />
                  )}
                  Step 2: Contact & Verification
                </div>
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  {done(3) ? (
                    <CheckCircle2 className="text-success" size={16} />
                  ) : (
                    <span className="inline-block h-4 w-4 rounded-full border border-border-gray" />
                  )}
                  Step 3: Shop Setup
                </div>
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  {done(4) ? (
                    <CheckCircle2 className="text-success" size={16} />
                  ) : (
                    <span className="inline-block h-4 w-4 rounded-full border border-border-gray" />
                  )}
                  Step 4: KYC & Bank Details
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-light-gray/30 p-3">
              <div className="text-xs font-semibold text-text-secondary">
                Next recommended action
              </div>
              <div className="mt-2 text-xs text-text-secondary">
                {sellerStatus === 'pending_verification'
                  ? 'Your verification is pending admin review.'
                  : 'Finish setup and submit for verification.'}
              </div>
              {sellerStatus !== 'pending_verification' ? (
                <div className="mt-3">
                  <Button onClick={() => navigate('/onboarding')}>
                    Continue onboarding
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border-gray bg-white p-4 shadow-card">
          <div className="text-sm font-semibold text-navy">Locked modules</div>
          <div className="mt-1 text-xs text-text-secondary">
            Products, Orders, Earnings, Enquiries and Support unlock after approval.
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <LockedModuleCard title="My Products" />
            <LockedModuleCard title="Orders" />
            <LockedModuleCard title="Earnings" />
            <LockedModuleCard title="Enquiries" />
            <LockedModuleCard title="Support" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => (
          <div key={item.id} className="rounded-xl bg-white p-4 shadow-card">
            <p className="text-sm text-text-secondary">{item.label}</p>
            <p className="text-2xl font-semibold text-navy">{item.value}</p>
            <p className="text-xs text-success">{item.trend}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-xl bg-white p-4 shadow-card xl:col-span-2">
          <h3 className="mb-4 font-semibold">Revenue Overview</h3>
          <RevenueChart data={revenueData} />
        </div>
        <div className="rounded-xl bg-white p-4 shadow-card">
          <h3 className="mb-3 font-semibold">Enquiries</h3>
          {enquiries.map((enquiry) => (
            <div key={enquiry.id} className="mb-2 rounded border p-2 text-sm">
              {enquiry.buyer} - {enquiry.product}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white p-4 shadow-card">
        <h3 className="mb-3 font-semibold">Recent Orders</h3>
        {orders.map((order) => (
          <div
            key={order.id}
            className="flex items-center justify-between border-b border-border-gray py-2 text-sm"
          >
            <span>
              {order.id} {order.customer}
            </span>
            <StatusBadge status={order.status} />
          </div>
        ))}
      </div>
    </div>
  )
}
