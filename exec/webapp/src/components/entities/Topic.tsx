import { Link, useParams } from 'react-router'
import { Hashtag } from 'iconoir-react'

type TopicProps = {
  topic: string
}

export const Topic = ({ topic }: TopicProps) => {
  const { brandId } = useParams()
  return (
    <Link
      to={`/b/${brandId}/topics/${encodeURIComponent(topic)}`}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-info text-info-content"
    >
      <Hashtag className="w-4 h-4" />
      {topic}
    </Link>
  )
}