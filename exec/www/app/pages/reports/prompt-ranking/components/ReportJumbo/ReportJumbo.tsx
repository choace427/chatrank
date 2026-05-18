import { useMemo } from 'react'
import clsx from 'clsx'
import { BadgePlusIcon, LinkIcon } from 'lucide-react'

import { copyText } from '~/util/copyText'
import { useBrandName } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import { useSectionRef } from '~/pages/reports/prompt-ranking/hooks/useSections'


export const ReportJumbo = () => {
  const brand = useBrandName() ?? ''
  const longestWord = brand.split(" ").sort((a, b) => b.length - a.length)[0]
  const sectionRef = useSectionRef('top')
  const copyUrl = useMemo(() => {
    return `https://chatrank.ai/reports/prompt-ranking?brand=${encodeURIComponent(brand)}&_s=copy`
  }, [brand])
  return (
    <>
      <div className="py-6">
        <h1 className="px-6 text-4xl pt-12 font-semibold lg:w-1/2 lg:mx-auto">
          <span
            className={clsx(
              'block',
              { 'max-md:text-2xl': longestWord.length > 5 }
            )}
          >
            <span className="max-lg:block opacity-80" ref={sectionRef}>{`Your `}</span>
            <span className="max-lg:block font-bold">
              <span className="text-orange-500">Chat</span>
              <span className="">{`Rank `}</span>
            </span>
            <span className="max-lg:block opacity-80">{`Report for `}</span>
          </span>
          <span
            className={clsx(
              'block font-bold md:text-9xl',
              {
                'font-bold text-6xl': longestWord.length > 5,
                'text-9xl': longestWord.length <= 5,
              })}>{brand}</span>
        </h1>
      </div>
      <div className="px-6 lg:w-1/2 lg:mx-auto">
        <button onClick={() => copyText(copyUrl)} className="mr-2 mb-2">
          <div className="inline-flex flex-row items-center justify-center gap-2 text-sm rounded border border-gray-200 bg-gray-100 px-4 py-2 hover:bg-gray-200 transition ease-in-out">
            <LinkIcon name="Link" className="w-4 h-4" />
            <span className="text-gray-600">Copy Link</span>
          </div>
        </button>
        <a href={`/`} target="_blank" rel="noopener noreferrer" className="mr-2 mb-2">
          <div className="inline-flex flex-row items-center justify-center gap-2 text-sm rounded border border-gray-200 bg-gray-100 px-4 py-2 hover:bg-gray-200 transition ease-in-out">
            <BadgePlusIcon name="BadgePlus" className="w-4 h-4" />
            <span className="text-gray-600">Create a new Report</span>
          </div>
        </a>
      </div>
    </>
  )
}