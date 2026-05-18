import { forwardRef } from 'react'
import { styled } from '@chatrank/styled'
import { NavArrowLeft } from 'iconoir-react'
import { Link, type LinkProps } from 'react-router'
import { useUiKitConfiguraiton } from '../configuration/UiKitConfiguration'

const Title = styled.h1('text-3xl font-semibold text-gray-900 flex flex-row items-center gap-1')
const Description = styled.p('text-sm text-gray-700')
const Container = styled.div('max-w-7xl mx-auto pb-12')
const PageHeader = styled.div('flex flex-col gap-6 mb-6')
const HeaderTop = styled.div('flex flex-row items-center justify-between')
const HeaderTitleContainer = styled.div('flex flex-col items-start gap-1 grow shrink')
const TitleContainer = styled.div('flex flex-col justify-start gap-3')
const backNavLinkStyles = 'flex flex-row items-center text-sm text-gray-500 hover:text-orange-500 transition-all duration-200'


const BackButton = forwardRef<HTMLAnchorElement, LinkProps>(function BackButtonComponent(props, ref) {
  const { children } = props
  const { LinkComponent } = useUiKitConfiguraiton()
  const BackNavLinkComponent = LinkComponent || Link
  return (
    <BackNavLinkComponent ref={ref} {...props} className={backNavLinkStyles}>
      <NavArrowLeft className="w-4 h-4" />
      {children}
    </BackNavLinkComponent>
  )
})

const ActionsRow = styled.div('flex items-center gap-1 mb-3 rounded-lg')

export const PageLayout = Object.assign(Container, {
  Title,
  Description,
  HeaderTop,
  HeaderTitleContainer,
  TitleContainer,
  BackButton,
  PageHeader,
  Container,
  ActionsRow,
})