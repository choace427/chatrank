import { forwardRef } from 'react'
import { type Size, textSize } from '../atoms/size'
import { type FontWeight, fontWeight } from '../atoms/fontWeight'
import clsx from 'clsx'
import { styled } from '@chatrank/styled'

type HeadingProps = {
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  size?: Size
  level?: 1 | 2 | 3 | 4 | 5 | 6
  weight?: FontWeight
}

const HeadingCore = forwardRef<HTMLHeadingElement, HeadingProps>((props, ref) => {
  const { children, className, size, level, weight, ...rest } = props
  const AsComponent = props.as || ('h' + (level ?? 1))
  return (
    <AsComponent ref={ref} className={clsx(
      textSize(size ?? 'md'),
      fontWeight(weight ?? 'medium'),
      className
      )} {...rest}>
      {children}
    </AsComponent>
  )
})

const LabelCore = forwardRef<HTMLLabelElement, HeadingProps>((props, ref) => {
  const { children, className, size, level, weight, ...rest } = props
  return (
    <label ref={ref} className={clsx(
      textSize(size ?? 'md'),
      fontWeight(weight ?? 'medium'),
      className
      )} {...rest}>
      {children}
    </label>
  )
})

const HeadingBar = styled.div<{ align?: 'top' }>((props) => ({
  'flex flex-row gap-2': true,
  'items-center': props.align !== 'top',
  'items-start': props.align === 'top',
}), ['align'])
const TitleSection = styled.div('grow')
const Actions = styled.div('flex flex-row items-center gap-2')

export const Heading = Object.assign(HeadingCore, {
  Label: LabelCore,
  Bar: HeadingBar,
  TitleSection,
  Actions,
})
  
