import { Pill, Flex } from '@chatrank/ui-kit'
import { useTrpc } from "@/infra/trpc"
import { sentenceCase } from "../../../../util/sentenceCase"

type Props = {
  brand: string
  topic: string
  brandId: string
  promptId?: string
}

const getFavicon = (url: string) => {
  try {
    const domain = new URL(url).hostname
    return `https://icons.duckduckgo.com/ip3/${domain}.ico`
  } catch {
    return null
  }
}

export const NewsForBrand = ({ brand, topic, brandId, promptId }: Props) => {
  const trpc = useTrpc()

  const { data } = trpc.citations.loadCitations.useQuery({ brandId, brand, topic, promptIds: promptId ? [promptId] : undefined })

  if (!data) return <div>Loading Citations...</div>

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {data.map((citation) => (
        <a
          key={citation.id}
          href={citation.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex gap-4 py-1.5 px-2 hover:bg-gray-50 transition-colors border-gray-200 border-solid border-b last:border-b-0 min-w-0 w-full overflow-hidden"
        >
          <div className="flex-shrink-0 w-5 h-5 mt-1">
            <img
              src={getFavicon(citation.url) ?? ''}
              alt=""
              className="w-5 h-5"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none'
              }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-row gap-1 items-center" data-authority={citation.pageAuthority}>
              <h3 className="text-md font-medium text-gray-900 leading-tight truncate">{citation.title}</h3>
              <div className="text-xs">Appeared {citation.count === 1 ? `once` : `${citation.count} times`}</div>
            </div>
            <p className="text-xs text-gray-600 leading-snug line-clamp-2 w-full overflow-hidden whitespace-pre-wrap">{citation.snippet?.replace('```', '').replace('plaintext', '').replace('\n', '')}</p>
            {(citation.contentFormat !== 'unknown' && citation.contentPlacement !== 'unknown' && citation.contentSourceType !== 'unknown') && (
              <Flex direction="horizontal" gap="md" className="items-center my-1">
                <Pill size="xs" color="gray">{sentenceCase(citation.contentFormat)}</Pill>
                <Pill size="xs" color="gray">{sentenceCase(citation.contentPlacement)}</Pill>
                <Pill size="xs" color="gray">{sentenceCase(citation.contentSourceType)}</Pill>
              </Flex>
            )}
          </div>
        </a>
      ))}
    </div>
  )
}