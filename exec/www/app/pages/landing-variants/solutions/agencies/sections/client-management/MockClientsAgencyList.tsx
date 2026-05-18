import { styled } from '@chatrank/styled'
import { useRef, useState } from 'react'
import {
  SiAlgolia, SiAlgoliaHex,
  SiTeradata, SiTeradataHex,
  SiSlack, SiSlackHex,
  SiVolkswagen, SiVolkswagenHex,
  Si1password, Si1passwordHex,
  SiAirbnb, SiAirbnbHex,
} from '@icons-pack/react-simple-icons'
import { ArrowUpRight, ArrowDownRight, User, Minus, Check } from 'iconoir-react'

import { util } from '~/rocket-pack'

const Container = styled.div('flex flex-col item-center justify-center h-full w-full')
const List = styled.ul('w-[90%] mx-auto space-y-1')
const Row = styled.li<{ isVisible: boolean }>(({ isVisible }) => ({
  'grid md:grid-cols-14 max-md:grid-cols-6 items-center bg-white/90 rounded-lg transition-opacity duration-1200': true,
  'opacity-100': isVisible,
  'opacity-0': !isVisible,
}), ['isVisible'])
const cellStyles = `p-3 text-sm`
const UserIcon = styled(User)('size-4 text-gray-600')
const BillingStatus = styled.div('flex items-center gap-1')
const CheckIcon = styled(Check)('size-4 text-green-600')
const MinusIcon = styled(Minus)('size-4 text-gray-400')
const makeClientLogo = (el: typeof SiAlgolia) => styled(el)('size-9 ' + cellStyles)
const ClientName = styled.div('col-span-3 ' + cellStyles)
const TrendBox = styled.div<{ trend: 'up' | 'down' }>(({ trend }) => ({
  [cellStyles]: true,
  'flex flex-row gap-1 col-span-2 justify-end items-center': true,
  'text-green-600': trend === 'up',
  'text-red-600': trend === 'down',
}), ['trend'])
const TrendUp = styled(ArrowUpRight, { strokeWidth: 4 })('size-2')
const TrendDown = styled(ArrowDownRight, { strokeWidth: 4 })('size-2')

type Client = {
  name: string
  Icon: ReturnType<typeof makeClientLogo>
  color: string
  value: number
  owner: string
  active: boolean
}

const logos: Client[] = [
  { name: 'Teradata', Icon: makeClientLogo(SiTeradata), color: SiTeradataHex, value: 3, owner: 'John Smith', active: true },
  { name: '1Password', Icon: makeClientLogo(Si1password), color: Si1passwordHex, value: -30, owner: 'Maria Garcia', active: true },
  { name: 'Algolia', Icon: makeClientLogo(SiAlgolia), color: SiAlgoliaHex, value: 8, owner: 'David Lee', active: true },
  { name: 'Slack', Icon: makeClientLogo(SiSlack), color: SiSlackHex, value: 38, owner: 'Sarah J', active: false },
  { name: 'Airbnb', Icon: makeClientLogo(SiAirbnb), color: SiAirbnbHex, value: 0.2, owner: 'Alex Wong', active: true },
]

export const MockClientsAgencyList = () => {
  const [visible, setVisible] = useState(0)
  const containerRef = useRef(null)
  util.useOnVisibleOnce(() => {
    let ineterval = setInterval(() => {
      setVisible((existing) => {
        if (existing > logos.length) clearInterval(ineterval)
        return existing + 1
      })
    }, 250)
  }, containerRef)

  return (
    <Container ref={containerRef}>
      <List>
        {logos.map(({ name, Icon, color, value, owner, active }, index) => (
          <Row key={name} isVisible={visible > index} data-isBVi={visible} data-boop={index} data-meep={visible > index}>
            <Icon style={{ color }} />
            <ClientName>{name}</ClientName>
            <TrendBox trend={value > 0 ? 'up' : 'down'}>
              {`${value}%`}
              {value > 0 ? <TrendUp /> : <TrendDown />}
            </TrendBox>
            <div className={cellStyles + ' col-span-4 flex items-center gap-2 max-md:hidden'}>
              <UserIcon />
              <span className="text-gray-600">{owner}</span>
            </div>
            <div className={cellStyles + ' col-span-3 max-md:hidden'}>
              <BillingStatus>
                {active ? <CheckIcon /> : <MinusIcon />}
                <span className={active ? 'text-green-600' : 'text-gray-400'}>
                  {active ? 'Active' : 'Inactive'}
                </span>
              </BillingStatus>
            </div>
          </Row>
        ))}
      </List>
    </Container>
  )
}
