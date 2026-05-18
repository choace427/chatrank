import { styled } from '@chatrank/styled'

export type FeatureCardColor = 'orange' | 'gray' | 'dark-gray' | 'light-orange' | 'blue'

export const FeatureCard = styled.div<{ color:  FeatureCardColor }>((props) => ({
    'bg-gradient-to-tr h-full aspect-[789/640]': true,
    'from-orange-500 to-orange-600': props.color === 'orange',
    'from-stone-300 to-stone-400': props.color === 'gray',
    'from-gray-800 to-gray-900': props.color === 'dark-gray',
    'from-orange-50 to-orange-100': props.color === 'light-orange',
    'from-blue-50 to-blue-100': props.color === 'blue',
}), ['color'])
