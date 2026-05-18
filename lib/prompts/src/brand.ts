import { AbstractAI, ChatMessage } from './interface'
import * as util from './util'
import dedent from 'dedent';
import { z } from 'zod'

import { youreSkilledPreamble } from './common';

const ColorTheme = z.object({
  dark: z.object({
    text: z.string(),
    boldBackground: z.string(),
    backgrounds: z.array(z.string()),
    title: z.string(),
    link: z.string(),
    badgeBackground: z.string(),
    badgeText: z.string(),
  }),
  light: z.object({
    text: z.string(),
    boldBackground: z.string(),
    backgrounds: z.array(z.string()),
    title: z.string(),
    link: z.string(),
    badgeBackground: z.string(),
    badgeText: z.string(),
  }),
})

type ColorTheme = z.infer<typeof ColorTheme>

const colorThemeSchema = util.toSchema(ColorTheme, 'color_theme')

type BrandOpinion = {
  opinion: string
}

type RequestMetadata = {
  prompt: string
}

export type BrandBaseResponse = { colorTheme: ColorTheme } & { brandOpinion: BrandOpinion } & { requestMetadata: RequestMetadata }

export const getBrandOpinion = async (prompt: string, ai: AbstractAI): Promise<BrandOpinion> => {
  const messages = [
    youreSkilledPreamble,
    util.systemMsg(dedent`
      The user will provide you with a company name, service, or product, and you will respond with an opinionated statement about the brand.
      The opinion should be a two sentences that describe the brand's strengths, weaknesses, and unique selling proposition. The first
      sentence should be a positive statement, and the second should be a negative statement if there is a strong negative opinion.
      ONLY ADD A NEGATIVE STATEMENT IF THERE IS A STRONG NEGATIVE OPINION WORTH NOTING. Otherwise just add another positive statement.

      Example input: Tesla

      Example response (string):
      Tesla is well respected for design, cutting edge technology, and performance. The company suffers from some quality issues and sustainability issues in cobalt sourcing.
    `),
    util.userMsg(prompt),
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  return {
    opinion: response.content
  }
}


const getColorTheme = async (prompt: string, ai: AbstractAI): Promise<ColorTheme> => {
  const messages = [
    util.systemMsg(dedent`
      You’re a skilled designer. The user wih provide you with a company name, service, or product, and you will respond with a color theme for a company slide deck.
      If you know the brand and colors, use iconic colors to ensure the deck is recognizable and envokes the brand. If not, imagine a company with the name given
      in the user’s prompy, and come up with something that feels appropriate for that brand.
      Additional backgrounds should have some variation in color and emotion to them.

      The theme should be a valid JSON object containing hex color codes for the following fields in both light and dark variants:
       - text: Color for text - this must contrast with the background color
       - boldBackground: Bold background color for the first slide
       - backgrounds: An array of background colors for other slides (up to 10)
       - title: Color for title text - this must contrast with the background color
       - link: Color for links - this must contrast with the background color
       - badgeBackground: Background color for badges
       - badgeText: Text color for badges - this must contrast with the badgeBackground color

      Example input: Google Docs

      Example response (JSON):
      {
        "dark": {
          "text": "#FFFFFF",
          "boldBackground": "#0C0C0D",
          "backgrounds": ["#1A1A1D", "#2A2A2E", "#333338", "#44444C", "#55555D", "#66666E", "#77777F", "#888890", "#9999A1", "#AAAAA2"],
          "title": "#00C244",
          "link": "#00C244",
          "badgeBackground": "#00C244",
          "badgeText": "#FFFFFF"
        },
        "light": {
          "text": "#000000",
          "boldBackground": "#00C244",
          "backgrounds": ["#F1F1F1", "#E8E8E8", "#DFDFDF", "#D6D6D6", "#CDCDCD", "#C4C4C4", "#BBBBBB", "#B2B2B2", "#A9A9A9", "#A0A0A0"],
          "title": "#0C0C0D",
          "link": "#00C244",
          "badgeBackground": "#00C244",
          "badgeText": "#FFFFFF"
        }
      }
    `),
    util.userMsg(prompt),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, colorThemeSchema)
  return response.content
}


export const getBrandBase = async (prompt: string, ai: AbstractAI): Promise<BrandBaseResponse> => {
  const normalizedPrompt = prompt.toLocaleLowerCase().trim().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  const [colorTheme, brandOpinion] = await Promise.all([
    getColorTheme(normalizedPrompt, ai),
    getBrandOpinion(normalizedPrompt, ai),
  ])


  return {
    requestMetadata: { prompt },
    colorTheme,
    brandOpinion,
  }
}
