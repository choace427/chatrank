import { Form, useNavigation, Link } from '@remix-run/react'
import { styled } from '@chatrank/styled'
import { Button, Flex } from '@chatrank/ui-kit'
import { SaveIcon, UserIcon } from 'lucide-react'
import type { SelectBrand, SelectOrganization, SelectOrganizationEntitlements, SelectUser } from '@chatrank/db'
import { plans, planMetadata } from '@chatrank/pricing'
import { useState } from 'react'

const Container = styled.div('max-w-4xl mx-auto py-12 px-6')
const Header = styled.div('flex justify-between items-center mb-8')
const Title = styled.h1('text-3xl font-bold')
const SubTitle = styled.h2('text-2xl mb-4 font-bold')
const FormGrid = styled.div('grid grid-cols-1 gap-6 mb-4')
const FormGroup = styled.div('space-y-2')
const Label = styled.label('block text-sm font-medium text-gray-700')
const Input = styled.input('w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500')
const Select = styled.select('w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500')
const UsersSection = styled.div('border-t border-gray-200 pt-8')
const UsersList = styled.div('space-y-4 mt-6')
const UserCard = styled.div('bg-white rounded-lg shadow-sm border border-gray-100 p-4')
const UserHeader = styled.div('flex items-center gap-3 mb-2')
const UserName = styled.h3('text-lg font-medium')
const UserRole = styled.span('text-sm text-gray-600')
const SubPageLink = styled(Link)('text-blue-500 hover:text-blue-700')

interface Props {
  organization: SelectOrganization
  organizationEntitlements: SelectOrganizationEntitlements,
  users: SelectUser[]
  brands: SelectBrand[]
  snapshotsAvailable: Record<string, string[]>
}

export function OrganizationEditor({ organization, organizationEntitlements, users, brands, snapshotsAvailable }: Props) {
  const navigation = useNavigation()
  const isSubmitting = navigation.state === 'submitting'
  
  // Form state management
  const [name, setName] = useState(organization.name)
  const [pendingStripeId, setPendingStripeId] = useState<string | null>(null)
  const [stripeCustomerId, setStripeCustomerId] = useState(organization.stripeCustomerId ?? '')
  const [editStripeCustomerId, setEditStripeCustomerId] = useState(false)
  const [autoSyncBillingStatus, setAutoSyncBillingStatus] = useState(organization.autoSyncBillingStatus)
  const [isPlanPaymentActive, setIsPlanPaymentActive] = useState(organization.isPlanPaymentActive)
  const [plan, setPlan] = useState(organization.plan ?? 'core')
  const [rankingDataRefresh, setRankingDataRefresh] = useState(organizationEntitlements.rankingPipelineUpdateFrequency)
  const [brandSnapshots, setBrandSnapshots] = useState<Record<string, string>>(
    Object.fromEntries(brands.map(brand => [brand.id, brand.currentSnapshotDate ?? '--none--']))
  )

  // Derived state
  const canAutoSync = Boolean(stripeCustomerId)
  const canEditPlan = !autoSyncBillingStatus
  const canEditRankingRefresh = !autoSyncBillingStatus

  return (
    <Container>
      <Header>
        <Title>Edit Organization</Title>
      </Header>

      <div className="flex gap-4 mb-8">
        <SubPageLink to={`/admin/jobs?organizations=specific&organizationIds=${organization.id}`}>
          <span className="flex items-center gap-2">
            Jobs
          </span>
        </SubPageLink>
      </div>

      <Form method="post">
        <FormGrid>
          <FormGroup>
            <Label htmlFor="name">Organization Name</Label>
            <Input
              type="text"
              id="name"
              name="name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label>Stripe Customer Id</Label>
            {editStripeCustomerId ? (
              <Input
                type="text"
                id="stripeCustomerId"
                name="stripeCustomerId"
                value={pendingStripeId ?? ''}
                onChange={e => setPendingStripeId(e.target.value)}
              />
            ) : (
              <div>
                {stripeCustomerId || '--none--'}
                <input
                  type="text"
                  id="stripeCustomerId"
                  name="stripeCustomerId"
                  className="sr-only"
                  value={stripeCustomerId}
                  readOnly
                />
              </div>
            )}
            <Flex gap="md">
              <Button
                type="button"
                variant="tertiary"
                onClick={() => {
                  setEditStripeCustomerId(!editStripeCustomerId)
                  if (!editStripeCustomerId) {
                    setPendingStripeId(stripeCustomerId)
                  } else {
                    setPendingStripeId(null)
                  }
                }}
              >
                {editStripeCustomerId ? 'Cancel' : 'Edit'}
              </Button>
              {editStripeCustomerId && (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => {
                    setEditStripeCustomerId(false)
                    if (pendingStripeId) {
                      setStripeCustomerId(pendingStripeId)
                    }
                  }}
                >
                  Save
                </Button>
              )}
            </Flex>
          </FormGroup>
          <FormGroup>
            <Label>Auto-Sync Billing</Label>
            {!canAutoSync && (
              <div>Cannot auto-sync billing without a stripe customer id</div>
            )}
            {canAutoSync && (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="autoSyncBillingStatus"
                  name="autoSyncBillingStatus"
                  checked={autoSyncBillingStatus}
                  onChange={e => setAutoSyncBillingStatus(e.target.checked)}
                />
                Auto-Sync Billing Status
              </label>
            )}
          </FormGroup>
          <FormGroup>
            <Label>Billing Status</Label>
            {autoSyncBillingStatus ? (
              <div>
                {isPlanPaymentActive ? 'Active' : 'Inactive'}
                <span className="text-sm text-gray-500">
                  (Auto-synced)
                </span>
              </div>
            ) : (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPlanPaymentActive"
                  name="isPlanPaymentActive"
                  checked={isPlanPaymentActive}
                  onChange={e => setIsPlanPaymentActive(e.target.checked)}
                />
                Is Plan Payment Active
              </label>
            )}
          </FormGroup>
          <FormGroup>
            <Label htmlFor="plan">Plan</Label>
            {!canEditPlan ? (
              <div>
                {plan}
                <span className="text-sm text-gray-500">
                  (Auto-synced)
                </span>
              </div>
            ) : (
              <Select
                id="plan"
                name="plan"
                value={plan}
                onChange={e => setPlan(e.target.value)}
              >
                {plans.map(planOption => (
                  <option key={planOption} value={planOption}>{planMetadata[planOption].title}</option>
                ))}
              </Select>
            )}
          </FormGroup>
          <FormGroup>
            <Label htmlFor="rankingDataRefresh">Ranking Data Refresh</Label>
            {!canEditRankingRefresh ? (
              <div>
                {rankingDataRefresh}
                <span className="text-sm text-gray-500">
                  (Auto-synced)
                </span>
              </div>
            ) : (
              <Select
                id="rankingDataRefresh"
                name="rankingDataRefresh"
                value={rankingDataRefresh}
                onChange={e => setRankingDataRefresh(e.target.value)}
              >
                {['never', 'daily', 'weekly', 'monthly'].map(option => (
                  <option key={option} value={option}>{option[0].toUpperCase() + option.slice(1)}</option>
                ))}
              </Select>
            )}
          </FormGroup>
        </FormGrid>
        <Button type="submit" size="lg" disabled={isSubmitting} className="mb-8">
          <SaveIcon className="w-4 h-4" />
          Save Changes
        </Button>

        <UsersSection>
          <SubTitle>Users</SubTitle>
          <UsersList>
            {users.map(user => (
              <UserCard key={user.id}>
                <UserHeader>
                  <UserIcon className="w-5 h-5 text-gray-400" />
                  <UserName>{user.name}</UserName>
                  <UserRole>({user.role})</UserRole>
                  <div className="grow" />
                  <Button.Anchor variant="tertiary" href={`/admin/users/${user.id}/impersonate`} size="sm">
                    Impersonate
                  </Button.Anchor>
                  <Button.Anchor variant="tertiary" href={`https://mixpanel.com/project/3514572/view/4016320/app/profile#distinct_id=${user.id}`} size="sm">
                    View Analytics
                  </Button.Anchor>
                </UserHeader>
                <div className="text-sm text-gray-600">{user.email}</div>
              </UserCard>
            ))}
          </UsersList>
        </UsersSection>
      </Form>
        <UsersSection>
          <SubTitle>Brands</SubTitle>
          <UsersList>
            {brands.map(brand => (
              <Form method="post" action={`/admin/organizations/${organization.id}/${brand.id}`} key={brand.id}>
                <UserCard key={brand.id}>
                  <UserHeader>
                    <UserIcon className="w-5 h-5 text-gray-400" />
                    <UserName>{brand.name}</UserName>
                  </UserHeader>
                  <div className="text-sm text-gray-600 flex flex-row items-center gap-2">
                    <div>Snapshot:</div>
                    <select 
                      name="currentSnapshotDate" 
                      value={brandSnapshots[brand.id]}
                      onChange={e => setBrandSnapshots(prev => ({
                        ...prev,
                        [brand.id]: e.target.value
                      }))}>

                      <option value="--none--" disabled>Select Snapshot</option>
                      {(snapshotsAvailable[brand.id] ?? []).map(snapshot => (
                        <option key={snapshot} value={snapshot}>{snapshot}</option>
                      ))}
                    </select>
                  </div>
                  <Button type="submit" size="sm" disabled={isSubmitting} className="mt-2">
                    Save Brand
                  </Button>
                </UserCard>
              </Form>
            ))}
          </UsersList>
        </UsersSection>
    </Container>
  )
}
