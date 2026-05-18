import { styled } from '@chatrank/styled';
import clsx from 'clsx';

type Variant = 'small' | 'prose' | 'wide' | 'full'

const containerVariants: Record<Variant, string> = {
  'small': 'max-w-lg mx-auto',
  'prose': 'max-w-2xl mx-auto',
  'wide': 'max-w-3xl mx-auto',
  'full': 'px-8'
}

type ContentContainerProps = {
  variant: Variant
  noPaddingY?: boolean
}

export const ContentContainer = styled('div')<ContentContainerProps>(({ variant, noPaddingY }) => 
  clsx(
    containerVariants[variant],
    !noPaddingY && 'py-8'
  )
);

