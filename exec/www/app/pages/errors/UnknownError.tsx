import { Header } from '~/components/header/Header'
import { styled } from '@chatrank/styled'

const PageWrapper = styled.div('h-screen w-screen flex flex-col items-center justify-center')
const PageTitle = styled.h1('text-3xl font-bold text-center')

export const UnknownError = () => {
  return (
    <>
      <Header />
      <PageWrapper>
        <PageTitle>Unknown Error</PageTitle>
      </PageWrapper>
    </>
  )
}