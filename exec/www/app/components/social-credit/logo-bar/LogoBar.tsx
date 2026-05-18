import { styled } from '@chatrank/styled'
import { Link } from '~/rocket-pack'
import { ArrowRight } from 'iconoir-react'

import { logos } from './logos'
import { useMemo } from 'react'

const TrustedByLink = styled(Link)('underline decoration-dotted hover:text-orange-700 text-orange-500 transition-colors')

const isCustomersPageLive = false

const LogoBarContainer = styled.div<{ hoverable: boolean }>((props) => ({
  'grid grid-cols-2 md:grid-cols-4 max-md:gap-4 md:gap-x-12 md:gap-y-6 w-full md:px-24 max-md:px-12 items-center justify-center content-center': true,
  'hover:opacity-80 transition-all group-hover:blur-sm': props.hoverable,
}))

export const LogoBar = () => {
  const logoList = useMemo(() => {
    const sliced = logos.slice(0, Math.floor(logos.length / 4) * 4).map(el => ({
      ...el,
      kind: 'logo',
    }))
    const extras = sliced.length < logos.length ? logos.slice(sliced.length) : []
    if (extras.length >= 2) {
      sliced.push({ kind: 'gap', name: 'gap', url: '', extraClasses: '' })
      sliced.push(...extras.slice(0, 2).map(el => ({
        ...el,
        kind: 'logo',
      })))
    }
    return sliced
  }, [logos])
  const logosBody = (
    <LogoBarContainer hoverable={isCustomersPageLive}>
      {logoList.map((logo) => (
        logo.kind === 'logo' ? (
          <img
            key={logo.name}
            src={logo.url}
            alt={logo.name}
            className={`w-full max-md:mx-auto max-md:px-4 mx-auto ${logo.extraClasses}`}
          />
        ) : (
          <div key="gap" className="col-span-1 max-md:hidden" />
        )
      ))}
    </LogoBarContainer>
  )

  return (
    <>
      <div className="text-center pb-12">
        Trusted by <TrustedByLink to="/solutions/agencies">Agencies</TrustedByLink> and <TrustedByLink to="/solutions/brands">Brands</TrustedByLink>
      </div>
      {isCustomersPageLive && (
        <a
          className="relative flex items-center justify-center group md:pb-32"
          href="/customers"
          >
          <div className='flex items-center justify-center gap-12 w-full hover:opacity-80 transition-all group-hover:blur-sm'>
            {logosBody}
          </div>

          <button className="inline-flex gap-2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 group cursor-pointer bg-orange-500 text-white hover:bg-orange-600 active:bg-orange-700 text-body-emphasis h-[41px] px-4 py-2 mx-auto absolute transition-all opacity-0 translate-y-full pointer-events-none shadow-2xl group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0">
            Meet our customers
            <ArrowRight className="size-4" />
          </button>
        </a>
      )}
      {!isCustomersPageLive && (
        <div
          className="relative flex items-center justify-center group md:pb-32"
          >
          {logosBody}
        </div>
      )}
    </>
  )
}