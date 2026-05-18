import { Header } from '~/components/header/Header'
import { styled } from '@chatrank/styled'

const PageWrapper = styled.div('h-screen w-screen flex flex-col items-center justify-center')
const PageTitle = styled.h1('text-3xl font-bold text-center')
const Subtitle = styled.p('text-lg text-center')

type NotFoundProps = {
  message?: string
}

export const NotFound = (props: NotFoundProps) => {
  const { message } = props
  return (
    <>
      <Header />
      <PageWrapper>
        <PageTitle>Page Not Found</PageTitle>
        <Subtitle>
          {message ? message : <>We couldn&apos;t find the page you were looking for.</>}
        </Subtitle>
      </PageWrapper>
    </>
  )
}