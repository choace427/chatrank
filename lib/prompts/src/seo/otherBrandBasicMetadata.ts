import { AbstractAI } from '../interface'
import dedent from 'dedent'

export type OtherBrandBasicMetadata = {
  isAmbiguous: true,
  isUnknown: true,
} | {
  isAmbiguous: false,
  isUnknown: true,
} | {
  url: string,
  description: string,
  isAmbiguous: false,
  isUnknown: false,
}

export const getOtherBrandBasicMetadata = async (args: {
  brandName: string,
  allowAmbiguous: boolean,
  ai: AbstractAI,
  referencePrompt?: string,
  additionalContext?: string
}): Promise<OtherBrandBasicMetadata> => {
  const {
    brandName,
    allowAmbiguous,
    ai,
    referencePrompt,
    additionalContext
  } = args
  const ambigiousExamples = dedent`
  Input:
    Name: prime
  Output:
    URL: <AMBIGUOUS>
  `
  const basePrompt = {
    role: 'system',
    content: dedent`
      The user will provide a brand name and an optional reference query that results in this brand being mentioned.
      If you know the brand or the owning brand, respond with the url of the brand's root domain in the following format:
      URL: <url>
      DESCRIPTION: <description>
      If you don't know the brand, respond with 'UNKNOWN' and omit the description.
      Do not generate a description or any other text. JUST the URL in the provided format.
      Use the prompt to disambiguate between brands if there are multiple matches.
      ${allowAmbiguous ? `If the brand is potentially ambiguous, respond with 'AMBIGUOUS' and omit the description.` : ''}

      Example:
      Input:
        Name: nike zoom vomero 5
      Output:
        URL: <https://www.nike.com>
        DESCRIPTION: Nike Zoom Vomero 5, a running shoe by Nike
      Input:
        Name: notarealbrand
      Output:
        URL: <UNKNOWN>
      ${allowAmbiguous ? ambigiousExamples.split('\n').join('\n      ') : ''}
      Input:
        Name: prime
        Prompt: What are some good alternatives to Netflix?
      Output:
        URL: <https://www.primevideo.com/>
        DESCRIPTION: Amazon Prime Video, a streaming service by Amazon
      Input:
        Name: prime
        Prompt: Trendy youth sports drinks
      Output:
        URL: <https://drinkprime.com/>
        DESCRIPTION: Prime Beverages, a sports drink brand
    `
  } as const
  const raw = await ai.getCompletion([
    basePrompt,
    ...(additionalContext ? [{
      role: 'user' as const,
      content: additionalContext
    }] : []),
    {
      role: 'user',
      content: `Name: ${brandName}, Prompt: ${referencePrompt}`
    }
  ])

  const urlMatch = raw.content.match(/URL:\s*<(.*)>/)?.[1]
  const descriptionMatch = raw.content.match(/DESCRIPTION:\s*(.*)/)?.[1]
  if (!urlMatch) {
    throw new Error(`No url found matched ` + raw.content)
  }

  const isAmbiguous = raw.content.includes('AMBIGUOUS')
  const isUnknown = isAmbiguous || raw.content.includes('UNKNOWN')

  if (isUnknown) {
    return {
      isUnknown,
      isAmbiguous,
    }
  }

  if (!descriptionMatch) {
    throw new Error(`No description found matched ` + raw.content)
  }

  return {
    url: urlMatch,
    description: descriptionMatch,
    isAmbiguous,
    isUnknown,
  }
}