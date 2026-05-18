// sitemap: lastmod=2025-04-21T10:10:32+01:00 changefreq=monthly priority=1.0
import clsx from 'clsx'
import { useCallback, useState } from 'react'
import { Header } from '~/components/header/Header'

import { ScrollSection } from '~/components/legacy-marketing-site/scroll-section/ScrollSection'
import { analytics } from '~/services/clientTracking/GoogleAnalytics'
import { useIsAdmin } from '~/services/auth/useSession'
import { MetaFunction } from '@remix-run/cloudflare'
import { buildMeta } from '~/util/buildMeta'

export const meta: MetaFunction = (args) => {
  const search = new URLSearchParams(args.location.search);
  const brand = search.get('brand')
  const title = brand ? `ChatRank | ${brand} Prompt Ranking Report` : 'ChatRank | Prompt Ranking Report'
  const ogTitle = brand ? `${brand} - ChatRank Prompt Ranking Report` : 'ChatRank Prompt Ranking Report'
  return buildMeta({
    title,
    ogTitle,
    canonical: "https://chatrank.ai/reports/landing/prompt-ranking",
    description: 'Use the FREE ChatRank Report to get insights on your brand\'s performance with ChatGPT and Google Search AI Answers.',
  })
};

export default function PromptRankingLanding() {
  const [email, setEmail] = useState('')
  const [brand, setBrand] = useState('')
  const isAdmin = useIsAdmin()
  const trackConversion = analytics.useConversion()
  const inputDisabled = !brand
  const maybeSkipTyper = isAdmin ? '&skipTyper=true' : ''
  const formAction = `/reports/prompt-ranking?brand=${encodeURIComponent(brand)}&email=${encodeURIComponent(email)}${maybeSkipTyper}`

  const handleFormSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setTimeout(() => {
      window.location.href = formAction
    }, 200)
    trackConversion()
  }, [trackConversion, formAction])
  return (
    <>
      <Header />
      <ScrollSection className="pt-16">
        {/* Report Form */}
        <div className="mt-32 max-w-md mx-auto">
         <h2 className="text-3xl font-semibold mb-6 text-center">
            {`Get Your `}
            <span className="relative">
              <span className="z-20">FREE</span>
              <span className="absolute bottom-0 left-[-5%] w-[110%] h-[6px] bg-orange-500/30 transform -rotate-2"></span>
            </span>
            {` AI Ranking Report`}
          </h2>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <form
              method="get"
              action={formAction}
              onSubmit={handleFormSubmit}
              className="space-y-3"
            >
              <div>
                <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1 text-left">
                  Brand Name
                </label>
                <input
                  id="brand"
                  name="brand"
                  type="text"
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                  placeholder="e.g. Acme Inc"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 text-left">
                  Work Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={inputDisabled}
                className={clsx(
                  'w-full px-4 py-2 text-sm rounded-lg text-white font-medium transition-all',
                  'bg-gradient-to-r from-orange-500 to-orange-600',
                  'hover:from-orange-600 hover:to-orange-700',
                  'focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2',
                  {
                    'opacity-50 cursor-not-allowed': inputDisabled,
                    'transform hover:-translate-y-0.5': !inputDisabled
                  }
                )}
              >
                Generate Free Report
              </button>
              <p className="text-xs text-gray-500 text-center">
                Get insights in 60 seconds
              </p>
            </form>
          </div>
        </div>
      </ScrollSection>
    </>
  )
}