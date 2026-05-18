import { styled } from "@chatrank/styled";
import { MapsArrow } from "iconoir-react";

const FeatureItemsCore = styled.ul('space-y-2')
const BulletWrapper = styled.div('flex items-center gap-2 bg-gray-100 mt-2 p-2 rounded-lg')
const BulletPoint = styled(MapsArrow)('rotate-90 size-4 shrink-0 grow-0')
const ItemLine = styled.li('flex gap-4 items-start')
const Body = styled.div('flex flex-col')
const Title = styled.h3('text-lg font-semibold font-georgia -mb-1')
const Description = styled.p('text-sm')

type FeatureItemProps = {
  title: string
  description: string
}
const FeatureItem = (props: FeatureItemProps) => {
  return (
    <ItemLine>
      <BulletWrapper>
        <BulletPoint />
      </BulletWrapper>
      <Body>
        <Title>{props.title}</Title>
        <Description>{props.description}</Description>
      </Body>
    </ItemLine>
  )
}

export const FeatureItems = Object.assign(FeatureItemsCore, { Item: FeatureItem })