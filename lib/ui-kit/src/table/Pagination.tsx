import { styled } from '@chatrank/styled'
import { Button  } from '../button'
import { NavArrowLeft, NavArrowRight } from 'iconoir-react'

const Container = styled.div('flex items-center justify-start gap-2')

type PaginationProps = {
  hasNext: boolean
  hasPrevious: boolean
  onNext: () => void
  onPrevious: () => void
  actions?: React.ReactNode
}

export const Pagination = ({ hasNext, hasPrevious, onNext, onPrevious, actions }: PaginationProps) => {
  return (
    <Container>
      <Button
        onClick={onPrevious}
        disabled={!hasPrevious}
        variant="secondary"
        size="xs"
      >
        <NavArrowLeft className="w-3 h-3" />
      </Button>
      <Button
        onClick={onNext}
        disabled={!hasNext}
        variant="secondary"
        size="xs"
      >
        <NavArrowRight className="w-3 h-3" />
      </Button>
      <div className="flex-1" />
      {actions}
    </Container>
  )
}
