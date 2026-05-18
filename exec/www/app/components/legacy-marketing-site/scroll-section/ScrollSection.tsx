import { forwardRef } from 'react'
import { styled } from '@chatrank/styled'

const Wrapper = styled.div('w-screen bg-white border-b border-gray-200')
const Container = styled.div<{ short?: boolean }>((props) => [
  'max-md:px-8 md:px-14 md:mx-24',
  {
    'min-h-screen': !props.short,
  },
], ['short'])


type ScrollSectionProps = {
  children: React.ReactNode
  short?: boolean
} & React.HTMLAttributes<HTMLDivElement>

export const ScrollSection = forwardRef<HTMLDivElement, ScrollSectionProps>((props, ref) => {
  const { children, ...rest } = props
  return (
    <Wrapper ref={ref}>
      <Container {...rest}>
        {children}
      </Container>
    </Wrapper>
  )
})