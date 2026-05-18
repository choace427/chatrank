import { CreditCard, CheckCircleSolid, XmarkCircle } from 'iconoir-react'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { Casing } from '@chatrank/util'
import { Button } from '@chatrank/ui-kit'
import { PlansLarge } from '~/pages/onboarding/pages/plans/PlansLarge'
import { useState } from 'react'

export const BillingSettings = () => {
  const { organization }= useBrandAndOrganization()

  const stripeSubscriptionState = organization.stripeSubscriptionState
  const isActive = organization.isPlanPaymentActive
  const [showPlans, setShowPlans] = useState(false)
  const subscriptionStatus = stripeSubscriptionState?.kind === 'subscription' ? stripeSubscriptionState.status : undefined


  let displayVariant: 'setup' | 'status' | 'custom' = 'custom'
  if (!organization.stripeCustomerId || !organization.autoSyncBillingStatus) {
    displayVariant = 'custom'
  } else if (isActive && !showPlans) {
    displayVariant = 'status'
  } else {
    displayVariant = 'setup'
  }

  return (
    <div className="w-full h-full overflow-y-scroll">
      <div className="max-w-3xl mx-auto py-12 px-6">
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Billing Settings</h1>
          <p className="text-gray-600">Manage your subscription and payment methods</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="p-6 bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gray-50">
                  <CreditCard className="text-gray-600" />
                </div>
                Billing
              </h2>
              {isActive && (
                <Button
                  onClick={() => setShowPlans(true)}
                  variant="tertiary"
                >
                  Manage Subscription
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {displayVariant === 'custom' && (
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">
                    Your subscription is managed by {organization.managedByAgencyId ? 'your agency' : 'ChatRank'}
                  </div>
                </div>
              )}
              {displayVariant === 'status' && (
                <div className="space-y-2">
                  {organization.isPlanPaymentActive && (
                    <div className="flex items-center gap-1.5 text-sm text-green-600">
                      <CheckCircleSolid />
                      <span>Active subscription</span>
                    </div>
                  )}
                  <div className="text-sm font-medium text-gray-900">
                    Current Plan: {Casing.toFirstUpperCase(organization.plan ?? 'Inactive')}
                  </div>
                  <div className="text-sm text-gray-600">
                    Manage your subscription and payment methods
                  </div>
                </div>
              )}
              {displayVariant === 'setup' && (
                <div className="space-y-6">
                  {!organization.isPlanPaymentActive && (
                    <div className="flex items-center gap-1.5 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                      <XmarkCircle />
                      <span>
                        {subscriptionStatus === 'canceled' && 'Subscription canceled'}
                        {subscriptionStatus === 'past_due' && 'Payment past due'}
                        {subscriptionStatus === 'unpaid' && 'Payment required'}
                        {subscriptionStatus === 'incomplete' && 'Subscription incomplete'}
                        {subscriptionStatus === 'incomplete_expired' && 'Subscription setup expired'}
                      </span>
                    </div>
                  )}
                  <div className="text-sm text-gray-600">
                    Choose a plan to get started
                  </div>
                  <PlansLarge
                    currentPlan={organization.plan}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BillingSettings
