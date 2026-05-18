import { Heading, HighlighterUnderline, Link } from '~/rocket-pack'
import { styled } from '@chatrank/styled'
import { featureSets, type FeatureColor } from './features'
import { NavArrowRight } from 'iconoir-react'

const FeatureIconBubble = styled.div<{ color: FeatureColor }>((props) => ({
  'rounded-lg p-2': true,
  'text-orange-50 bg-orange-500': props.color === 'orange',
  'text-blue-50 bg-blue-500': props.color === 'blue',
  'text-green-50 bg-green-500': props.color === 'green',
  'text-yellow-50 bg-yellow-500': props.color === 'yellow',
}))

export const FeaturesOverview = () => {
  return (
    <div className='space-y-12 bg-gray-100 p-24 max-md:px-6 rounded-lg'>
      <div className="max-w-[588px] mx-auto text-content-primary text-center">
        <div className="mb-6 flex items-center justify-center">
          <div className="w-[289px] aspect-[289/187] flex items-center justify-center relative">
            <img src="/img/boost-flip.png" className="size-40" alt="ChatRank mascot riding a rocket" />
          </div>
        </div>
        <Heading size="2xl" level={2}>
          Meet the <em>ultimate toolkit</em> for taking control of your AI Brand
        </Heading>
        <p className="text-body md:text-body-lg mt-2">
          From tracking to content creation, give your team the tools they need
          to stand out and win in <HighlighterUnderline>ChatGPT</HighlighterUnderline> and <HighlighterUnderline>Google Answers</HighlighterUnderline>.
        </p>
      </div>
      {featureSets.map((fs) => (
        <div className='space-y-2' key={fs.title}>
          <Link to={fs.link} navArrow>
            {fs.title}
          </Link>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {fs.features.map((feature) => (
              <a
                key={feature.title}
                href={feature.link}
                onClick={(e) => {
                  e.preventDefault()
                  if (feature.link.startsWith('#')) {
                    document.querySelector(feature.link)?.scrollIntoView({ behavior: 'smooth' })
                  } else {
                    window.location.href = feature.link
                  }
                }}
                className='flex flex-row gap-3 py-2 cursor-pointer transition-colors group'
              >
                <div>
                  <FeatureIconBubble color={feature.color}>
                    <feature.icon className={`size-5 ${feature.iconClass ?? ''}`} />
                  </FeatureIconBubble>
                </div>
                <div className='flex flex-col text-gray-900'>
                  <h3 className='text-lg font-medium opacity-80 -mt-1 flex flex-row items-center'>
                    {feature.title}
                    <NavArrowRight className='size-4 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-1' />
                  </h3>
                  <p className='text-sm opacity-70'>{feature.description}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}