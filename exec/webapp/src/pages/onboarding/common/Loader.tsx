import { styled } from '@chatrank/styled'
import { Animation, Heading } from "@chatrank/ui-kit"

const LoadingContainer = styled.div('w-full pt-24 flex flex-col items-center justify-center mt-24 mb-24')

type Props = {
  message: string
}
export const Loader = ({ message }: Props) => {
  return (
    <LoadingContainer>
      <Animation.AiBlob className="size-24 mt-8" playing />
      <Heading className="mt-2 animate-pulse">{message}</Heading>
    </LoadingContainer>
  )
}