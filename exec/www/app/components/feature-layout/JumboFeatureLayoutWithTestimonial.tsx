import { Heading } from '~/rocket-pack'
import { Link } from '@remix-run/react'
import { VideoPlayer } from '~/rocket-pack'
import { useMemo, useState } from 'react'
import { Play, ArrowUpRight, ArrowRight } from 'iconoir-react'

type JumboColor = 'orange' | 'dark-gray' | 'light-gray'

type JumboFeatureLayoutWithTestimonialProps = {
    title: string
    scrollId: string
    description: string
    discoverTag: string
    color?: JumboColor
    productFeatureBody: React.ReactNode
    learnMoreLink?: string
    testimonial: {
      quote: string
      company: string
      author: string
      authorTitle: string
      splashImage: string
      logoUrl?: string
      action?: {
        kind: 'link'
        href: string
        label: string
      } | {
        kind: 'video'
        src: string
        label: string
      }
    }
}

export const JumboFeatureLayoutWithTestimonial = (props: JumboFeatureLayoutWithTestimonialProps) => {
  const [openVideoPlayer, setOpenVideoPlayer] = useState(false)
  const testimonialClasses = useMemo(() => {
    return [
      props.testimonial.action !== undefined ? 'cursor-pointer' : '',
      "bg-gray-900 text-white rounded-lg overflow-hidden relative lg:block md:w-1/3",
    ].join(' ')
  }, [props.testimonial.action])
  const testimonial = (
    <>
      <span className="overflow-hidden block align-top absolute inset-0 object-cover">
        <img
          alt={props.testimonial.company}
          loading="lazy"
          width={387}
          height={640}
          decoding="async"
          data-nimg={1}
          className="w-full h-full object-cover"
          src={props.testimonial.splashImage}
        />
      </span>
      <div className="h-full flex flex-col relative group">
        {props.testimonial.logoUrl && <img src={props.testimonial.logoUrl} className="w-42 m-6" alt={`${props.testimonial.company} logo`} />}
        <div className='h-full w-full grow shrink' />
        <div className='bg-gradient-to-t from-gray-900/80 to-transparent space-y-4 p-6 pt-42 text-left'>
          <blockquote className="text-xl grow" style={{ fontFamily: 'Georgia, serif' }}>
            “{props.testimonial.quote}”
          </blockquote>
          <div className="text-sm text-white">
            <p>{props.testimonial.author}</p>
            <p>{props.testimonial.authorTitle}</p>
          </div>
        </div>
        {props.testimonial.action && (
          <div className="absolute bottom-0 left-0 right-0 w-full h-full md:opacity-0 group-hover:opacity-100 transition bg-black/50 flex items-center justify-center">
            {props.testimonial.action.kind === 'video' && (
              <Play className='size-12' />
            )}
            {props.testimonial.action.kind === 'link' && (
              <ArrowUpRight className='size-12' />
            )}
          </div>
        )}
      </div>
    </>
  )

  let featureColor = 'from-orange-500 to-orange-600'
  if (props.color === 'dark-gray') {
    featureColor = 'from-gray-800 to-gray-900'
  }
  if (props.color === 'light-gray') {
    featureColor = 'from-gray-200 to-gray-300'
  }

  return (
    <article className="flex flex-col gap-6 md:py-20">
      <div className="flex flex-col md:flex-row">
        <div className="relative opacity-0">
          {/* Scroll tartget to ensure we can scroll to a reasonable top of screen position */}
          <div id={props.scrollId} className="absolute -top-32" />
        </div>
        <div className="grow">
          <Heading level={2} className="mb-2" size='2xl'>
            {props.title}
          </Heading>
          <p className="text-body mb-3 max-w-[588px]">
            {props.description}
          </p>
          <a
            className="relative inline-flex gap-2 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 group cursor-pointer transition hover:text-alarmalade-500 active:text-alarmalade-600 text-body-emphasis p-0 h-auto rounded-none text-alarmalade-500 group"
            href={props.learnMoreLink}
          >
            {props.discoverTag}
            <ArrowRight className="size-4 group-hover:translate-x-1 transition" />
          </a>
        </div>
      </div>
      <div className="flex gap-4 md:flex-row max-md:flex-col">
        <div className="flex flex-col gap-4 w-full md:gap-6 lg:max-w-[789px]">
          <div>
            <div className="w-full lg:aspect-[789/640]">
              <div>
                <div
                  className="rounded-lg overflow-hidden"
                >
                  <div className={`bg-gradient-to-tr h-full aspect-[789/640] ${featureColor}`}>
                    {props.productFeatureBody}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {props.testimonial.action?.kind === 'link' && (
          <Link to={props.testimonial.action.href} className={testimonialClasses}>
            {testimonial}
          </Link>
        )}
        {props.testimonial.action?.kind === 'video' && (
          <>
            <button onClick={() => setOpenVideoPlayer(true)} className={testimonialClasses}>
              {testimonial}
            </button>
            <VideoPlayer
              open={openVideoPlayer}
              onOpenChange={setOpenVideoPlayer} src={props.testimonial.action.src} />
          </>
        )}
        {props.testimonial.action === undefined && (
          <div className={testimonialClasses}>
            {testimonial}
          </div>
        )}
      </div>
    </article>

  )
}