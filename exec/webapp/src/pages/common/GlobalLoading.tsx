import { styled } from '@chatrank/styled'

const Container = styled.div('flex flex-col justify-center items-center h-screen gap-2 animate-pulse')
const Logo = styled.img('size-5')
const Text = styled.h1('text-2xl font-bold text-orange-500')
const LogoLine = styled.div('flex items-center gap-2')

export const GlobalLoading = () => {
  return (
    <Container>
      <LogoLine>
        <Logo src="/favicon.svg" />
        <Text>ChatRank</Text>
      </LogoLine>
    </Container>
  )
}