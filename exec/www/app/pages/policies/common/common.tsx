import { styled } from '@chatrank/styled'
import { Link } from '@remix-run/react'
import { Heading } from '~/rocket-pack'

export const Page = styled.div('min-h-screen bg-gray-50')
export const Content = styled.div('max-w-3xl mx-auto px-6 py-16')
export const BackLink = styled(Link)('mb-12 text-gray-600 hover:text-gray-900 flex items-center gap-2 text-sm font-medium')

export const Title = styled(Heading, { level: 1 })('text-4xl font-bold text-gray-900 mb-8')
export const LastUpdated = styled.p('text-gray-500 mb-12')

export const Section = styled.section('mb-12')
export const SectionTitle = styled.h2('text-2xl font-semibold text-gray-900 mb-4')
export const SectionSubTitle = styled.h2('text-lg font-semibold text-gray-900 mb-4')
export const Paragraph = styled.p('text-gray-700 mb-4 leading-relaxed')
export const List = styled.ul('list-disc pl-6 mb-4 text-gray-700 space-y-2')
export const ListItem = styled.li('leading-relaxed')
