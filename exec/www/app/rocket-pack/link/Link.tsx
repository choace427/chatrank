import { forwardRef } from 'react'
import { Link as RemixLink } from '@remix-run/react'
import { NavArrowRight } from 'iconoir-react'
import clsx from 'clsx'

type LinkProps = {
  children: React.ReactNode
  navArrow?: boolean
  className?: string
} & React.ComponentProps<typeof RemixLink>

export const Link = forwardRef<HTMLAnchorElement, LinkProps>((props, ref) => {
  const { children, navArrow, className, ...rest } = props

  return (
    <RemixLink
      ref={ref}
      className={clsx('group inline-flex items-center gap-1 opacity-80 hover:opacity-100', className)}
      {...rest}
    >
      {children}
      {navArrow && (
        <NavArrowRight
          className="transition-transform duration-200 -translate-x-0.5 group-hover:translate-x-0.25 size-4"
          strokeWidth={2}
        />
      )}
    </RemixLink>
  )
})

Link.displayName = 'Link'
