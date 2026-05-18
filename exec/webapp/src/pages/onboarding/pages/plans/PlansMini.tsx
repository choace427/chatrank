import { styled } from '@chatrank/styled'
import { Text } from '@chatrank/ui-kit'
import { HoverCard } from 'radix-ui'
import { SelectablePlan, marketingFeatures, planMetadata } from '@chatrank/pricing'

const PlanHoverCardBody = styled(HoverCard.Content)('z-50 w-62 rounded-lg bg-white p-6 shadow-lg')

const PlanContainer = styled.div('flex flex-col gap-2 w-full')

const PlanTitle = styled(Text)('text-xl font-semibold text-center')

const PriceSection = styled.div('my-1 text-center')

const Price = styled(Text)('text-4xl font-bold')

const PriceSubtext = styled(Text)('text-sm text-gray-600')

const FeaturesList = styled.ul('list-none flex-grow text-sm')

const Feature = styled.li('flex items-center gap-2 before:content-["✓"] before:text-green-500')

interface PriceProps {
  amount: number;
  period: string;
}

const PriceDisplay = ({ amount, period }: PriceProps) => (
  <PriceSection>
    <Price>${amount}</Price>
    <PriceSubtext>per {period}</PriceSubtext>
  </PriceSection>
);

interface PlanProps {
  title: string;
  price: PriceProps;
  features: string[];
}

const PlanDetails = ({
  title,
  price,
  features,
}: PlanProps) => {
  return (
    <PlanContainer>
      <PlanTitle>{title}</PlanTitle>
      <PriceDisplay {...price} />
      <FeaturesList>
        {features.map((feature, index) => (
          <Feature key={index}>{feature}</Feature>
        ))}
      </FeaturesList>
    </PlanContainer>
  )
};

interface PlansProps {
  plan: SelectablePlan
  children: React.ReactNode
}

export const PlanHoverCard = ({ plan, children }: PlansProps) => {
  const features = marketingFeatures[plan]
  const meta = planMetadata[plan]
  return (
    <HoverCard.Root>
      <HoverCard.Trigger asChild>
        {children}
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <PlanHoverCardBody
          sideOffset={5}
        >
          <PlanDetails
            title={features.title}
            price={{ amount: meta.prices.usd, period: 'month' }}
            features={features.features}
          />
          <HoverCard.Arrow className="fill-white" />
        </PlanHoverCardBody>
      </HoverCard.Portal>
    </HoverCard.Root>
  )
};

