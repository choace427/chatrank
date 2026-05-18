import { forwardRef } from "react"
import clsx from "clsx"
import { gapXSize, gapYSize, type Size } from '../atoms/size'

type Props = {
  children: React.ReactNode
  className?: string
  as?: React.ElementType
  columns?: number | { sm?: number; md?: number; lg?: number }
  gap?: Size | { x?: Size; y?: Size }
  fillContainer?: boolean
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'className'>

const GridContainer = forwardRef<HTMLDivElement, Props>((props, ref) => {
  const { children, className, fillContainer, columns = 1, gap, as: asProp, ...rest } = props
  const AsComponent = asProp || 'div'
  const gapX = (typeof gap === 'string' ? gap : gap?.x) || 'none'
  const gapY = (typeof gap === 'string' ? gap : gap?.y) || 'none'

  const getColumnsClass = (cols: number | { sm?: number; md?: number; lg?: number }) => {
    if (typeof cols === 'number') {
      return `grid-cols-${cols}`
    }
    return clsx(
      cols.sm && `sm:grid-cols-${cols.sm}`,
      cols.md && `md:grid-cols-${cols.md}`,
      cols.lg && `lg:grid-cols-${cols.lg}`
    )
  }

  return (
    <AsComponent
      ref={ref}
      className={clsx(
        'grid',
        getColumnsClass(columns),
        fillContainer && 'w-full',
        gapXSize(gapX),
        gapYSize(gapY),
        className
      )}
      {...rest}
    >
      {children}
    </AsComponent>
  )
})

type GridItemProps = {
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  colSpan?: number | { sm?: number; md?: number; lg?: number }
}

const GridItem = forwardRef<HTMLDivElement, GridItemProps>((props, ref) => {
  const { children, className, colSpan, as: asProp, ...rest } = props
  const AsComponent = asProp || 'div'

  const getColSpanClass = (span: number | { sm?: number; md?: number; lg?: number }) => {
    if (typeof span === 'number') {
      return `col-span-${span}`
    }
    return clsx(
      span.sm && `sm:col-span-${span.sm}`,
      span.md && `md:col-span-${span.md}`,
      span.lg && `lg:col-span-${span.lg}`
    )
  }

  return (
    <AsComponent
      ref={ref}
      className={clsx(colSpan && getColSpanClass(colSpan), className)}
      {...rest}
    >
      {children}
    </AsComponent>
  )
})

export const Grid = Object.assign(GridContainer, {
  Item: GridItem,
})
