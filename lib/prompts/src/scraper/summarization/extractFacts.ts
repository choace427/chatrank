import { AbstractAI, ChatMessage } from '../../interface'
import * as util from '../../util'
import dedent from 'dedent';

type Fact = {
  snippet: string
  fact: string
  question: string
}

export const getMarkdownFacts = async (
  ai: AbstractAI,
  markdown: string,
): Promise<Fact[]> => {
  const messages = [
    util.systemMsg(dedent`
      You will be given a markdown formatted webpage. Extract all fact statements from
      the page and return separated by newlines in the following format:
      [question]||[fact]||[snippet]

      Only return the results, do not return any other data.
      Ignore action statements or partial sentences that may represent buttons or links.
      If the text contains ||, skip those characters.
      If there's more than one likely question, add multiple lines. Limit to 3 questions per fact. Limit to 20 facts per page.


      Example (input):
      # Taco Bell
      Come try out our new Burrito Supreme. With stores across America we're always close by.
      ## Menu
      - Burrito Supreme: [new] A delicious burrito with a spicy kick.
      - CrunchWrap: Two hard tostada shells wrapped in a soft tortilla.
      Example (output):
      Is the Burrito Supreme new?||The Burrito Supreme is new||Come try out our new Burrito Supreme.
      When was the Burrito supreme introduced?||The Burrito Supreme is new||Come try out our new Burrito Supreme.
      Is the Burrito Supreme spicy?||The Burrito Supreme has a spicy kick||A delicious burrito with a spicy kick.
      What is the flavor of the Burrito Supreme?||The Burrito Supreme has a spicy kick||A delicious burrito with a spicy kick.
      What are spicy options at Taco Bell?||The Burrito Supreme has a spicy kick||A delicious burrito with a spicy kick.
      How is the CrunchWrap made?||CrunchWrap is two hard tostada shells wrapped in a soft tortilla||Two hard tostada shells wrapped in a soft tortilla.
      What are Taco Bell Menu items with hard taco shells?||CrunchWrap is two hard tostada shells wrapped in a soft tortilla||Two hard tostada shells wrapped in a soft tortilla.
      What's on the Taco Bell Menu?||Burrito Supreme is on the TacoBell Menu||Burrito Supreme
      What's on the Taco Bell Menu?||CrunchWrap is on the TacoBell Menu||CrunchWrap
      Where are Taco Bell stores located?||TacoBell is located in stores across America||With stores across America we're always close by.
     `),
    util.userMsg(dedent`
      website:
      ${markdown}
    `),
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  console.log('extracted facts', response.content)
  return response.content.split('\n').map((fact) => {
    const [question, factText, snippet] = fact.split('||')
    return { question, fact: factText, snippet }
  }).filter((fact) => fact.question && fact.fact && fact.snippet)
}
