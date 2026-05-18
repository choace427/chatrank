import { Heading } from '~/rocket-pack'
import { FeatureCard } from './FeatureCard'
import type { FeatureCardColor } from './FeatureCard'

type FeatureWithSmallDemoProps = {
    title: string
    scrollId: string
    description: string
    color: FeatureCardColor
    productFeatureBody: React.ReactNode
    descriptionBody: React.ReactNode
    swap?: boolean
}

export const FeatureWithSmallDemo = (props: FeatureWithSmallDemoProps) => {
  const descriptionAndTitle = (
    <div className="lg:col-span-3 col-span-1 flex flex-col md:flex-row max-md:order-2 max-md:px-6">
      <div className="relative opacity-0">
        <div id={props.scrollId} className="absolute -top-42" />
      </div>
      <div className="grow">
        <Heading level={2} className="mb-2" size='2xl'>
          {props.title}
        </Heading>
        <p className="text-body mb-3 max-w-[588px]">
          {props.description}
        </p>
        <div>
          {props.descriptionBody}
        </div>
      </div>
    </div>
  )
  const productDemo = (
    <div className="lg:col-span-2 col-span-1 max-md:order-1 max-md:w-[480px] max-md:max-w-[80%] max-md:mx-auto">
      <div className="w-full lg:aspect-[789/640]">
        <div
          className="rounded-lg overflow-hidden"
        >
          <FeatureCard color={props.color}>
            {props.productFeatureBody}
          </FeatureCard>
        </div>
      </div>
    </div>
  )
  return (
    <article className="grid lg:grid-cols-5 md:grid-cols-2 max-md:grid-cols-1 gap-12 lg:py-24 py-16 max-md:space-y-12">
      {props.swap ? productDemo : descriptionAndTitle}
      {props.swap ? descriptionAndTitle : productDemo}
    </article>

  )
}