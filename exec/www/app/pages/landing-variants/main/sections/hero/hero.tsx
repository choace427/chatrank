import { styled } from '@chatrank/styled'
import { Button, HighlighterUnderline } from '~/rocket-pack'

import { LogoBar } from '~/components/social-credit/logo-bar/LogoBar'

const HeroContainer = styled.div('relative mx-auto max-w-[1192px] max-xl:px-4')

export const Hero = () => {
  return (
    <HeroContainer>
      <section className="pt-12 lg:pt-32">
        <div className="max-w-[588px] text-center mx-auto flex flex-col mb-8 md:mb-30 text-content-primary max-md:space-y-8 md:space-y-4">
          <h1 className="text-h2 md:text-h1 relative">
            <span style={{ fontFamily: 'Georgia, serif' }} className='font-regular md:text-7xl max-md:text-5xl text-3xl'>
              The Search Game
              <br />
              is Changing.
            </span>
          </h1>
          <p className="text-body md:text-xl max-md:text-lg text-balance">
            ChatRank is the all-in-one AI toolkit to stand out and win in <HighlighterUnderline>ChatGPT</HighlighterUnderline> and <HighlighterUnderline>Google Answers</HighlighterUnderline>.
          </p>
          <div className="flex gap-3 mt-1 items-center justify-center">
            <Button.Anchor
              href="https://cal.com/chatrank/chatrank-demo"
              target="_blank"
              size="md"
              rel="noopener noreferrer"
              variant="primary"
            >
              Book a demo
            </Button.Anchor>
            <Button.Anchor
              href="/login"
              size="md"
              variant="secondary"
            >
              Sign up Now
            </Button.Anchor>
          </div>
        </div>
        <LogoBar />
      </section>
    </HeroContainer>
  )
}