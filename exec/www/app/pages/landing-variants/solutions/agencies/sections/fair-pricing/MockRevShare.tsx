import { styled } from '@chatrank/styled'
import { useRef, useState } from 'react'
import { SiAfterpay } from '@icons-pack/react-simple-icons'
import { CreditCard, Bank, User, Check, Clock, Xmark } from 'iconoir-react'

import { util } from '~/rocket-pack'

const Container = styled.div('flex flex-col item-center justify-center h-full w-full')
const List = styled.ul('w-[90%] mx-auto space-y-1')
const Row = styled.li<{ isVisible: boolean }>(({ isVisible }) => ({
  'grid md:grid-cols-14 max-md:grid-cols-8 items-center bg-white/90 rounded-lg transition-opacity duration-1200': true,
  'opacity-100': isVisible,
  'opacity-0': !isVisible,
}), ['isVisible'])
const cellStyles = `p-3 text-sm`
const UserIcon = styled(User)('size-4 text-gray-600')
const PaymentStatus = styled.div('flex items-center gap-1')
const CheckIcon = styled(Check)('size-4 text-green-600')
const ClockIcon = styled(Clock)('size-4 text-yellow-600')
const XIcon = styled(Xmark)('size-4 text-red-600')
const CreditCardIcon = styled(CreditCard)('size-4 text-gray-600')
const BankIcon = styled(Bank)('size-4 text-gray-600')
const AfterpayIcon = styled(SiAfterpay)('size-4')


type PaymentMethod = 'card' | 'wire' | 'afterpay'
type PlanType = 'core' | 'plus' | 'pro'
type PaymentStatus = 'completed' | 'pending' | 'failed'

type Transaction = {
  id: string
  date: string
  amount: number
  paymentMethod: PaymentMethod
  plan: PlanType
  customer: string
  status: PaymentStatus
}

const transactions: Transaction[] = [
  { id: 'T1', date: '2025-06-10', amount: 499, paymentMethod: 'card', plan: 'pro', customer: 'John Smith', status: 'completed' },
  { id: 'T2', date: '2025-06-09', amount: 299, paymentMethod: 'wire', plan: 'plus', customer: 'Maria Garcia', status: 'pending' },
  { id: 'T3', date: '2025-06-08', amount: 149, paymentMethod: 'afterpay', plan: 'core', customer: 'David Lee', status: 'completed' },
  { id: 'T4', date: '2025-06-07', amount: 499, paymentMethod: 'card', plan: 'pro', customer: 'Sarah J', status: 'failed' },
  { id: 'T5', date: '2025-06-06', amount: 299, paymentMethod: 'wire', plan: 'plus', customer: 'Alex Wong', status: 'completed' },
]

export const MockRevShare = () => {
  const [visible, setVisible] = useState(0)
  const containerRef = useRef(null)
  util.useOnVisibleOnce(() => {
    let interval = setInterval(() => {
      setVisible((existing) => {
        if (existing > transactions.length) clearInterval(interval)
        return existing + 1
      })
    }, 250)
  }, containerRef)

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'card': return <CreditCardIcon className='shrink-0' />
      case 'wire': return <BankIcon className='shrink-0' />
      case 'afterpay': return <AfterpayIcon className='shrink-0' />
    }
  }

  const getStatusIcon = (status: PaymentStatus) => {
    switch (status) {
      case 'completed': return <CheckIcon />
      case 'pending': return <ClockIcon />
      case 'failed': return <XIcon />
    }
  }

  const getStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case 'completed': return 'text-green-600'
      case 'pending': return 'text-yellow-600'
      case 'failed': return 'text-red-600'
    }
  }

  const getPlanBadgeColor = (plan: PlanType) => {
    switch (plan) {
      case 'core': return 'bg-gray-100 text-gray-800'
      case 'plus': return 'bg-blue-100 text-blue-800'
      case 'pro': return 'bg-purple-100 text-purple-800'
    }
  }

  return (
    <Container ref={containerRef}>
      <List>
        {transactions.map(({ id, date, amount, paymentMethod, plan, customer, status }, index) => (
          <Row key={id} isVisible={visible > index}>
            <div className={cellStyles + ' col-span-1 flex items-center gap-2'}>
              {getPaymentIcon(paymentMethod)}
            </div>
            <div className={cellStyles + ' col-span-2'}>
              <span className={`px-2 py-1 rounded-full text-xs ${getPlanBadgeColor(plan)}`}>
                {plan.toUpperCase()}
              </span>
            </div>
            <div className={cellStyles + ' col-span-5 flex items-center gap-2'}>
              <PaymentStatus>
                {getStatusIcon(status)}
                <span className={getStatusColor(status)}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              </PaymentStatus>
            </div>
            <div className={cellStyles + ' col-span-6 flex items-center justify-end gap-2 max-md:hidden'}>
              <UserIcon />
              <span className="text-gray-600">{customer}</span>
            </div>
          </Row>
        ))}
      </List>
    </Container>
  )
}
