import { forwardRef } from 'react'
import { InfoIcon } from 'lucide-react'
import { textSize, paddingXSize, paddingYSize } from '../atoms/size'
import clsx from 'clsx'
import { fontWeight } from '../atoms/fontWeight'
import { styled } from '@chatrank/styled'
import { Link } from 'react-router'

type Color = 'blue' | 'gray' | 'orange' | 'red' | 'green'

const colorClasses = (color: Color, border: boolean) => ({
  blue: { 'bg-blue-500 text-blue-700': true, 'border-2 border-blue-700': border },
  gray: { 'bg-gray-200 text-gray-700': true, 'border-2 border-gray-700': border },
  orange: { 'bg-orange-50 text-orange-900': true, 'border-2 border-orange-100': border },
  red: { 'bg-red-500 text-red-700': true, 'border-2 border-red-700': border },
  green: { 'bg-green-500 text-green-700': true, 'border-2 border-green-700': border },
})[color]

type NoticeProps = {
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  icon?: React.ElementType
  color?: Color
}

const Title = styled.h4('font-semibold')
const Body = styled.p('text-sm')
const CTAFooter = styled.div('text-sm flex flex-row mt-2')
const CTALink = styled(Link)('inline opacity-80 hover:opacity-100 underline decoration-dotted cursor-pointer')

const NoticeCore = forwardRef<HTMLDivElement, NoticeProps>((props, ref) => {
  const { children, className, color, ...rest } = props
  const AsComponent = props.as || 'div'
  const Icon = props.icon || InfoIcon
  return (
    <AsComponent ref={ref} className={clsx(
      textSize('md'),
      fontWeight('normal'),
      colorClasses(color ?? 'blue', true),
      paddingXSize('lg'),
      paddingYSize('lg'),
      'rounded-md',
      'inline-flex flex-row items-start gap-2',
      className
      )} {...rest}>
      <Icon className={clsx("w-5 h-5 mt-1", colorClasses(color ?? 'blue', false))} />
      <div className="flex-1">
        {children}
      </div>
    </AsComponent>
  )
})

export const Notice = Object.assign(NoticeCore, {
  Title,
  Body,
  CTAFooter,
  CTALink,
})