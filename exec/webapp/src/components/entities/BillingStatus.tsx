import { styled } from '@chatrank/styled'
import { Pill, atoms } from '@chatrank/ui-kit'

type BillingStatusProps = {
  isPlanPaymentActive: boolean
  size: atoms.size.Size
}

const StatusBadge = styled(Pill)<{ isPlanPaymentActive: boolean }>(({ isPlanPaymentActive }) => ({
  'px-2 py-1 rounded-full text-xs font-medium': true,
  'bg-green-100 text-green-800': isPlanPaymentActive,
  // 'bg-yellow-100 text-yellow-800': status === 'past_due', // todo could add some warning state
  'bg-red-100 text-red-800': !isPlanPaymentActive,
}))

export const BillingStatus = ({ isPlanPaymentActive, size }: BillingStatusProps) => {
  return (
    <StatusBadge size={size} isPlanPaymentActive={isPlanPaymentActive}>{isPlanPaymentActive ? 'active' : 'inactive'}</StatusBadge>
  )
}