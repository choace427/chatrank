import clsx from 'clsx'
import { MegaphoneIcon } from 'lucide-react'

import { styled } from '@chatrank/styled'
import { TightContainer } from "@chatrank/ui-kit"
import { useCtaLinks } from '~/pages/reports/prompt-ranking/hooks/useCtaLinks'

const RocketImage = styled.img('md:w-52 md:h-52 max-md:w-32 max-md:h-32')

export const BelowFoldCTA = () => {
  const links = useCtaLinks('below-fold-cta')
  return (
    <div>
      <div className="lg:py-24 max-lg:pt-12">
        <TightContainer className="p-8 bg-gradient-to-br from-sky-50 to-indigo-200 lg:rounded-xl flex flex-col items-center">
          <RocketImage src="/img/boost-flip.png" alt="rocket" />
          <h3 className="text-3xl font-semibold text-center text-sky-900">Ready to boost your ChatRank?</h3>
          <p className='mb-8 mt-2'>Understanding your brand is just the beginning.</p>

          <a
            href="/login"
            className={clsx(
              'mt-4 flex flex-row items-center gap-3 group cursor-pointer text-sky-900 border border-2 rounded-lg mx-auto border-sky-900 px-4 py-2',
              'hover:bg-sky-900/5 hover:shadow-md hover:shadow-sky-900/30 transition duration-300 ease-in-out',
            )}
          >
            <h3 className={clsx('text-lg font-semibold')}>Create an Account</h3>
          </a>
          <div className='w-[30%] h-[2px] bg-sky-900/30 my-6 mx-auto'/>
          <h3 className="text-center">Get press now, by connecting with thousands of Journalists</h3>
          <a
            href={links.justReachOut}
            target="_blank"
            rel="noopener noreferrer"
            className={clsx(
              'mt-4 inline-flex flex-row items-center gap-3 group cursor-pointer text-indigo-500 border border-2 rounded-lg mx-auto border-indigo-500 px-4 py-2',
              'hover:bg-indigo-500/5 hover:shadow-md hover:shadow-indigo-500/30 transition duration-300 ease-in-out',
            )}
          >
            <MegaphoneIcon className="w-6 h-6 text-indigo-500" />
            <h3 className={clsx('text-lg font-semibold')}>Try JustReachOut for Free</h3>
          </a>
        </TightContainer>
      </div>
    </div>
  )
}