import { styled } from '@chatrank/styled'
const LeftRightLayoutCmp = styled.div('md:grid md:grid-cols-3 md:gap-8 mt-2 lg:mt-12')
const Left = styled.div('md:col-span-2')
const Right = styled.div('md:col-span-1 max-md:mt-8')
const RightImage = styled.img('md:w-full max-md:w-[20%] max-sm:w-[50%] block mx-auto object-cover rounded-lg')

export const LeftRightLayout = Object.assign(LeftRightLayoutCmp, { Left, Right, RightImage })