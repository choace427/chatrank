import { styled } from '@chatrank/styled'
import { TightContainer, NullSuspense } from '@chatrank/ui-kit'
import { useBrandName } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import { useReportData } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'

const AlertContainer = styled.div('w-full flex md:flex-row max-md:flex-col items-center gap-6 mt-12 rounded-lg p-6')
const AlertLabel = styled.label('block pb-8 text-sm font-semibold')
const UnknownBrandIcon = styled.img('md:w-52 md:h-52 max-md:w-32 max-md:h-32')
const AlertLink = styled.anchor('underline text-left')

const WarningTitle = styled.h1('text-xl font-bold mb-2')
const WarningSubtitle = styled.p('text-md font-semibold opacity-80')
const DidYouMeanText = styled.p('text-md font-semibold opacity-80 mt-6')
const DidYouMeanLink = styled.anchor('underline')

export const BrandKnowledgeDisclaimer = () => {
  const brandName = useBrandName()

  const metadata = useReportData('brandMetadata')
  const disambiguation = useReportData('disambiguation')

  return (
    <TightContainer className="mb-8">
      <NullSuspense values={{ metadata, disambiguation }}>
        {({ metadata, disambiguation }) => {
          const recommendations = [
            metadata.brandMetadata.didYouMean,
            ...disambiguation.options.map(option => option.brand),
          ]
          .filter(recommendation => recommendation && recommendation.toLocaleLowerCase() !== brandName?.toLocaleLowerCase()) as string[]
        if (!recommendations.length) {
          return (<></>)
        }
        return (
          <>
            <div>
              {recommendations.length && (
                <DidYouMeanText>
                  {`Did you mean `}
                  {recommendations.map((recommendation, index) => (
                    <span key={index}>
                      {index > 0 && ', '}
                      <DidYouMeanLink href={`https://chatrank.ai/reports/prompt-ranking?brand=${encodeURIComponent(recommendation)}`}>{recommendation}</DidYouMeanLink>
                    </span>
                  ))}
                  {`?`}
                </DidYouMeanText>
              )}
            </div>
            {!metadata.brandMetadata.isKnown && (
              <AlertContainer>
                <UnknownBrandIcon src="/img/notfoundrobot-trns.png" />
                <AlertLabel>
                  <WarningTitle>{`AI tools are still learning about “${brandName}”`}</WarningTitle>
                  <WarningSubtitle className="mb-1">
                    {`Some prompts recommendations may be less relevant. You can try to refine your prompt with a more specific prompt, or browse the prompts recommended. `}
                  </WarningSubtitle>
                  <WarningSubtitle className="mb-1">
                    {`Models are updated periodically, so your brand may be added in the future. `}
                    <AlertLink href="https://2lrkczpfh30.typeform.com/to/p6Pe8ZoY">Reach out</AlertLink>
                    {` to ensure your brand is known and well positioned amongst your customers.`}
                  </WarningSubtitle>
                </AlertLabel>
              </AlertContainer>
            )}
          </>
        )
        }}
      </NullSuspense>
    </TightContainer>
  )
}