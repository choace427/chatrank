import { HighlighterUnderline, Button } from '~/rocket-pack'

export const BrandsHero = () => {
  return (
    <div className="lg:mt-32 max-w-[588px] text-center mx-auto flex flex-col mb-8 md:mb-30 text-content-primary max-md:space-y-8 md:space-y-4 max-md:pt-12">
      <h1 className="text-h2 md:text-h1 relative">
        <span style={{ fontFamily: 'Georgia, serif' }} className='font-regular text-6xl'>
          Take control
          <br />
          of your AI brand.
        </span>
      </h1>
      <p className="text-body md:text-lg max-md:text-md text-balance mt-4">
        ChatRank is the all-in-one AI toolkit to stand out and win in <HighlighterUnderline>ChatGPT</HighlighterUnderline> and <HighlighterUnderline>Google Answers</HighlighterUnderline>.
      </p>
      <div className="flex gap-3 mt-8 items-center justify-center">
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
  )
}