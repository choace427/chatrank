import { marketingFeatures, planMetadata, SelectablePlan } from '@chatrank/pricing';
import { styled } from '@chatrank/styled';
import { Check } from 'iconoir-react';
import { Button, Heading, Text } from '~/rocket-pack';

const PlanContainer = styled.div('rounded-2xl p-5 flex flex-col justify-between bg-white border-2 border-gray-200 h-[615px]')
const PlanMeta = styled.div('border-b-2 flex flex-col gap-3 border-b-gray-200 pb-6')
const PlanFeatures = styled.div('flex flex-col gap-2 mt-6')
const PlanFeature = styled.div('flex gap-2 items-center')
const CheckIcon = styled(Check)('text-gray-400 shrink-0')
const PlanButton = styled(Button)('w-full h-[52px] text-lg')

const PlansHeroContainer = styled.div('mt-10')
const PlansGrid = styled.div('grid lg:grid-cols-3 md:grid-cols-2 max-md:grid-cols-1 gap-8 mt-4')

type PricingCard = {
  plan: SelectablePlan
}

const PricingCard = (props: PricingCard) => {
  const { plan } = props

  const features = marketingFeatures[plan]
  const meta = planMetadata[plan]
  
  return (
    <PlanContainer>
      <div>
        <PlanMeta>
          <Text size='xl' weight='medium'>{meta.title}</Text>
          <Heading size='3xl' level={2}>${meta.prices.usd}</Heading>
          <Text size='lg'>Per month</Text>
        </PlanMeta>

        <PlanFeatures>
          {features.features.map(feature => (
            <PlanFeature>
              <CheckIcon />
              <Text size='lg'>{feature}</Text>
            </PlanFeature>
          ))}
        </PlanFeatures>
      </div>

      <PlanButton>Get started with {meta.title}</PlanButton>
    </PlanContainer>
  );
};

export const PlansHero = () => {
  return (
    <PlansHeroContainer>
      <Text size='xl' weight='medium'>Select the right plan for your team</Text>
      <PlansGrid>
        {(["core", "plus", "pro"] as SelectablePlan[]).map(plan => (
          <PricingCard plan={plan}/>
        ))}
      </PlansGrid>
    </PlansHeroContainer>
  )
}
