import {  Book, NumberedListLeft, RssFeedTag, MediaVideoPlus, DesignPencil, ChatPlusIn, Star, GraphUp, Brain, TransitionLeft } from 'iconoir-react'
import { Template } from './templates-list/interface'
import clsx from 'clsx'

type Format = Template['contentFormat']

export const lookup: Record<Format, typeof Book> = {
  educational: Book,
  informational: GraphUp,
  list_based: NumberedListLeft,
  comparative: TransitionLeft,
  user_testimonial: Star,
  thought_leadership: Brain,
  news: RssFeedTag,
  media_rich: MediaVideoPlus,
  user_generated: ChatPlusIn,
}

export const colorLookup: Record<Format, string> = {
  educational: 'bg-blue-200 text-blue-800',
  informational: 'bg-sky-200 text-sky-800',
  list_based: 'bg-yellow-200 text-yellow-800',
  comparative: 'bg-rose-200 text-rose-800',
  user_testimonial: 'bg-green-200 text-green-800',
  thought_leadership: 'bg-indigo-200 text-indigo-800',
  news: 'bg-teal-200 text-teal-800',
  media_rich: 'bg-red-200 text-red-800',
  user_generated: 'bg-gray-200 text-gray-800',
}

export const ContentFormatIcon = ({ format }: { format?: string }) => {
  const Icon = (format && format in lookup) ? lookup[format as Format] : DesignPencil
  const color = (format && format in colorLookup) ? colorLookup[format as Format] : 'bg-secondary'
  return <Icon className={clsx("size-10 mt-2 p-2 rounded-lg text-secondary-content shrink-0", color)} strokeWidth={2} />
}