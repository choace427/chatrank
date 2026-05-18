import { forwardRef } from 'react'
import { styled } from '@chatrank/styled'
import clsx from 'clsx'

type Props = {
  containerClassName?: string
  barClassName?: string
  value: number  
  colorScale?: boolean
  colorScaleInverted?: boolean
}

const computeColorScale = (value: number) => {
  if (value > 0.5) {
    return 'bg-green-500'
  }
  if (value > 0.2) {
    return 'bg-yellow-500'
  }
  return 'bg-red-500'
}

const Container = styled.div('rounded-full relative h-[0.75em] bg-gray-200')
const Bar = styled.div('rounded-full h-[0.75em] absolute h-full')
const HealthBarComponent = forwardRef<HTMLDivElement, Props>((props, ref) => {
  const { containerClassName, barClassName, value: valueRaw, colorScale, colorScaleInverted } = props
  const value = Math.min(Math.max(valueRaw, 0), 1)

  const color = (colorScale || colorScaleInverted) ? computeColorScale(colorScaleInverted ? 1 - value : value) : 'bg-blue-500'

  return (
    <Container ref={ref} className={containerClassName}>
      <Bar className={clsx(color, barClassName)} style={{ width: `${value * 100}%` }} />
    </Container>
  )
})

export const HealthBar = Object.assign(HealthBarComponent, {})