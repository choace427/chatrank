import { Link } from 'react-router'
import { Search } from 'iconoir-react'
import { Pill } from '@chatrank/ui-kit'
import clsx from 'clsx'
import { useBrandAndOrganization } from '@/services/session/useSession'

type PromptProps = {
  id: string
  noLink?: boolean
  prompt: string
  size?: 'xs' | 'sm'
} | { 
  noLink: true
  prompt: string
  size?: 'xs' | 'sm'
}

export const Prompt = (props: PromptProps) => {
  const { brandId } = useBrandAndOrganization()
  const inner = (
    <Pill color="gray" size={props.size ?? 'xs'} className='inline-flex items-center gap-1 font-normal'>
      <Search className={clsx('w-3 h-3', props.size === 'sm' && 'w-4 h-4 -ml-1')} />
      {props.prompt}
    </Pill>
  )

  if (props.noLink) {
    return inner
  }

  return (
    <Link
      to={`/b/${brandId}/prompts/${props.id}`}
    >
      {inner}
    </Link>
  )
}