import { styled } from '@chatrank/styled'
import { Button, Card, Text } from '@chatrank/ui-kit'
import { SelectablePlan, Plan, marketingFeatures, planMetadata } from '@chatrank/pricing'
import { useBrandAndOrganization, useClientConfig } from '@/services/session/useSession'
import React, { useMemo } from 'react'

const PlansContainer = styled.div('grid grid-cols-3 gap-4')

const PlanCard = styled(Card)<{ isCurrentPlan?: boolean, disabled?: boolean }>((props) => ({
  'flex flex-col p-6 gap-2 relative': true,
  'border border-orange-500': props.isCurrentPlan,
  'opacity-60': props.disabled,
}), ['isCurrentPlan', 'disabled'])

const DisabledContainer = styled.div('text-xs w-full flex items-center justify-start mt-2')
const DisabledBody = styled(Text, { size: 'xs' })('italic text-gray-600')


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
  plan: SelectablePlan
  price: PriceProps;
  features: string[];
  buttonText: string;
  onSelect?: () => void;
  disabled?: boolean;
  isCurrentPlan?: boolean
  disabledReason?: React.ReactNode
}

const PlanView = ({
  title,
  plan,
  price,
  features,
  buttonText,
  onSelect,
  disabled,
  isCurrentPlan,
  disabledReason,
}: PlanProps) => {
  const clientConfig = useClientConfig()
  const { organization } = useBrandAndOrganization()
  const buttonBody = (
    <>
      {isCurrentPlan ? 'Current Plan' : buttonText}
      {!isCurrentPlan && <Button.NavArrowRight />}
    </>
  )
  return (
    <PlanCard isCurrentPlan={isCurrentPlan} disabled={disabled}>
      <PlanTitle>{title}</PlanTitle>
      <PriceDisplay {...price} />
      <FeaturesList>
        {features.map((feature, index) => (
          <Feature key={index}>{feature}</Feature>
        ))}
      </FeaturesList>
      <DisabledContainer>
        <DisabledBody>
          {disabled && disabledReason}
        </DisabledBody>
      </DisabledContainer>
      {onSelect && (
        <Button
          variant={isCurrentPlan ? 'secondary' : 'primary'}
          onClick={onSelect}
          disabled={disabled || isCurrentPlan}
          className="w-full text-center items-center"
        >
          {buttonBody}
        </Button>
      )}
      {!onSelect && (
        <Button.Anchor
          variant={isCurrentPlan ? 'secondary' : 'primary'}
          href={`${clientConfig.WWWUrl}/api/billing/stripe/checkout?plan=${plan}&organizationId=${organization.id}&successUrl=${encodeURIComponent(window.location.href)}`}
          disabled={disabled || isCurrentPlan}
          className="w-full text-center items-center"
        >
          {buttonBody}
        </Button.Anchor>
      )}
    </PlanCard>
  )
};

interface PlansProps {
  onSelectPlan?: (plan: SelectablePlan) => void;
  disabled?: boolean
  className?: string
  currentPlan?: Plan | null
  disabledTiers?: {
    [plan in SelectablePlan]?: React.ReactNode
  }
}

const showTiers = ['core', 'plus', 'pro'] as const

export const PlansLarge = ({ onSelectPlan, disabled, className, currentPlan, disabledTiers: disabledTiersRaw }: PlansProps) => {
  const disabledTiers = useMemo(() => {
    return disabledTiersRaw ?? {}
  }, [disabledTiersRaw])
  
  return (
    <>
      <PlansContainer className={className}>
        {showTiers.map(tier => {
          const meta = planMetadata[tier]
          const features = marketingFeatures[tier]
          return (
            <PlanView
              title={meta.title}
              plan={tier}
              price={{ amount: meta.prices.usd, period: 'month' }}
              features={features.features}
              buttonText={`Select ${meta.title}`}
              onSelect={onSelectPlan ? () => onSelectPlan(tier) : undefined}
              isCurrentPlan={currentPlan === tier}
              disabled={disabled || !!disabledTiers[tier]}
              disabledReason={disabledTiers[tier]}
            />
          )
        })}
      </PlansContainer>
      <Text className="mt-6 text-center">
        Need services or enterprise solutions? Contact our sales team at{' '}
        <a href="mailto:sales@chatrank.ai" className="text-blue-500 hover:underline cursor-pointer">
          hi@chatrank.ai
        </a>
      </Text>
    </>
  );
};