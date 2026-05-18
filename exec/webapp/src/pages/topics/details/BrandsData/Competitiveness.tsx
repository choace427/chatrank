import { styled } from '@chatrank/styled'
import { Flex, HealthBar, Animation } from '@chatrank/ui-kit'
import clsx from 'clsx'
import { useMemo } from 'react'
import { HoverCard } from 'radix-ui'
import { Tooltip } from '@chatrank/ui-kit'
import { InfoCircle } from 'iconoir-react'
import { competitiveness } from '@chatrank/scores'

const ScoreCircle = styled.div('relative w-32 h-32 flex items-center justify-center')
const ScoreNumber = styled.div('text-3xl font-bold')
// const ScoreLabel = styled.div('text-lg font-medium max-w-[90%] mx-auto text-center')
const MetricLabel = styled.div('text-sm font-medium text-gray-700 whitespace-nowrap')


function RadialProgress({ value, color }: { value: number, color: string }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / 100) * circumference;
  
  return (
    <svg className="absolute top-0 left-0 w-full h-full -rotate-90">
      {/* Background circle */}
      <circle
        className="stroke-gray-200"
        strokeWidth="6"
        fill="transparent"
        r={radius}
        cx="64"
        cy="64"
      />
      {/* Progress circle */}
      <circle
        style={{ 
          strokeDasharray: circumference,
          strokeDashoffset: circumference - progress,
          stroke: color,
          transition: 'stroke-dashoffset 0.5s ease-out, stroke 0.3s ease'
        }}
        strokeWidth="6"
        fill="transparent"
        r={radius}
        cx="64"
        cy="64"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type CompetitivenessProps = {
  competitiveScores: {
    score: number,
    rankingStrength: number
    citationStrength: number
    concentration: number
  } | undefined
}

const citationStrengthTooltip = (citationStrength: number) => {
  if (citationStrength > 0.7) {
    return 'Web Results are highly relevant to the prompt, targeted content will be difficult to place'
  }
  if (citationStrength > 0.4) {
    return 'Web Results are moderately relevant to the prompt, targeted content is possible'
  }
  return 'Web Results are less relevant to the prompt, targeted content is easier to place'
}

const concentrationTooltip = (concentration: number) => {
  if (concentration > 0.7) {
    return 'Results are highly concentrated, predominantly from a few brands'
  }
  if (concentration > 0.4) {
    return 'Results are moderately concentrated, a few brands make up the majority of results'
  }
  return 'Results are widely dispersed, with a mix of brands appearing in results'
}


const Secondary = styled.span('opacity-80 font-regular')
const ScoreLabel = styled.span('font-semibold')
const Pill = styled.div('font-regular text-sm text-gray-800 px-3 border py-1 rounded-sm inline-flex items-center gap-1')

const CompetitivenessLoaded = ({ competitiveScores }: CompetitivenessProps) => {
  if (!competitiveScores) {
    throw new Error('No competitive scores')
  }
  const level = competitiveness.getLevel(competitiveScores.score)
  const config = competitiveness.uiConfig[level]

  const subScores = useMemo(() => {
    return [
      {
        label: 'Citation Strength',
        tooltip: citationStrengthTooltip(competitiveScores.citationStrength),
        value: competitiveScores.citationStrength,
      },
      {
        label: 'Concentration',
        tooltip: concentrationTooltip(competitiveScores.concentration),
        value: competitiveScores.concentration,
      },
      // {
      //   label: 'Ranking Strength',
      //   tooltip: (<span>Measure of the relevance and authority of the top 30 ranked result</span>),
      //   value: competitiveScores.rankingStrength,
      // },
    ]
  }, [competitiveScores])

  return (
    <HoverCard.Root>
      <HoverCard.Trigger asChild>
        <Pill className={`${config.bgColor} ${config.borderColor} ${config.color}`}>
          <Secondary>{config.label}</Secondary>
          <ScoreLabel>{Math.round(competitiveScores.score * 100)}</ScoreLabel>
        </Pill>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          className="z-50 w-126 rounded-lg bg-white p-4 shadow-lg border border-gray-200"
          sideOffset={5}
        >
          <Flex direction="horizontal" gap="xl" className="items-center">
            <ScoreCircle>
              <RadialProgress value={competitiveScores.score * 100} color={config.stroke} />
              <div className="text-center relative z-10">
                <ScoreNumber className={config.color}>{Math.round(competitiveScores.score * 100)}</ScoreNumber>
                <ScoreLabel className="text-gray-600 text-xs -mt-1">{config.label}</ScoreLabel>
              </div>
            </ScoreCircle>
            <div className="flex-1">
              <div className={clsx('text-lg font-semibold', config.color)}>
                {config.label}
                <HoverCard.Root>
                  <HoverCard.Trigger asChild>
                    <span className="ml-2 inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 cursor-help">
                      alpha
                    </span>
                  </HoverCard.Trigger>
                  <HoverCard.Portal>
                    <HoverCard.Content
                      className="z-50 w-64 rounded-lg bg-white p-4 shadow-lg border border-gray-200"
                      sideOffset={5}
                    >
                      <div className="space-y-2">
                        <div className="font-medium text-gray-900">Alpha Feature</div>
                        <p className="text-sm text-gray-600">
                          The competitiveness score is currently in alpha. We're actively refining our methodology and would love your feedback to make it more useful.
                        </p>
                        <a
                          href="mailto:hi@chatrank.ai"
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Share your feedback →
                        </a>
                      </div>
                      <HoverCard.Arrow className="fill-white" />
                    </HoverCard.Content>
                  </HoverCard.Portal>
                </HoverCard.Root>
              </div>
              <p className="text-gray-600 text-sm">{config.description}</p>
              <div className="mt-2">
                {subScores.map(subScore => (
                  <div key={subScore.label} className='grid lg:grid-cols-2 gap-2 items-center mb-2'>
                    <Flex direction="horizontal" gap="sm" className='items-center shrink grow'>
                      <MetricLabel>{subScore.label}</MetricLabel>
                      <Tooltip
                        content={subScore.tooltip}
                      >
                        <InfoCircle className='w-3 h-3' />
                      </Tooltip>
                    </Flex>
                    <HealthBar
                      containerClassName="w-full shrink grow text-xs"
                      value={subScore.value}
                      colorScaleInverted
                    />
                  </div>
                ))}
                {/* <Flex direction="horizontal" gap="lg" fillContainer className='items-center'>
                  <Flex direction="horizontal" gap="sm" className='items-center shrink grow'>
                    <MetricLabel>Crowdedness</MetricLabel>
                    <Tooltip
                      content={
                        <span>
                          <span className="font-semibold">{competitiveScores.thirtyThirtyCount} brands</span> not in the top 30 show up 30% of the time or more
                        </span>
                      }
                    >
                      <InfoIcon className='w-3 h-3' />
                    </Tooltip>
                  </Flex>
                  <HealthBar
                    containerClassName="w-full shrink grow"
                    value={competitiveScores.crowdedness}
                  />
                </Flex> */}
              </div>
            </div>
          </Flex>
          <HoverCard.Arrow className="fill-white" />
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  )
}

export function Competitiveness({ competitiveScores }: CompetitivenessProps) {
  if (!competitiveScores) {
    const config = competitiveness.uiConfig[competitiveness.getLevel(0)]
    return (
      <Pill className={`${config.bgColor} ${config.borderColor} ${config.color}`}>
        <Secondary>Loading</Secondary>
        <Animation.Loader playing className="size-5"/>
      </Pill>
    )
  }
  return (
    <CompetitivenessLoaded competitiveScores={competitiveScores} />
  )
}
