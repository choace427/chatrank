import { styled } from '@chatrank/styled'
import { Favicon, Button } from '@chatrank/ui-kit'
import { typer } from '@chatrank/ui-kit'
import { useState, useMemo } from 'react'
import { Circle, CheckCircleSolid } from 'iconoir-react'

const ArticleBar = styled.label<{ visible: boolean, offset: number }>((props) => ({
  'flex items-center gap-2 transition-opacity rounded px-4 py-1': true,
  'opacity-0': !props.visible,
  'opacity-100': props.visible,
  'delay-100': props.offset === 1,
  'delay-200': props.offset === 2,
  'delay-300': props.offset >= 3,
}), ['visible', 'offset'])

const ArticleTitleSection = styled.div('flex flex-col')
const ArticleTitle = styled.a('truncate text-sm font-semibold hover:underline cursor-pointer')
const ArticleSubTitle = styled.div('truncate w-full text-xs text-gray-500')
const GenerateButton = styled(Button)<{ visible: boolean }>((props) => ({
  'mt-4 delay-400': true,
  'opacity-0': !props.visible,
  'opacity-100': props.visible
}), ['visible'])

const RadioButton = (props: { checked: boolean }) => (
  <div className="size-6 relative">
    <CheckCircleSolid className={styled.cx("size-6 text-orange-500 absolute top-0 left-0 opacity-0 transition-opacity", { 'opacity-100': props.checked })} />
    <Circle className={styled.cx("size-6 text-gray-200 absolute top-0 left-0", { 'opacity-0 hidden': props.checked, 'opacity-100': !props.checked })} />
  </div>
)

export type ChooseAnArticleStepProps = {
  onComplete: () => void
  onSelect: (url: string) => void
  topArticles: { id: string, title: string, url: string }[]
}

export const ChooseAnArticleStep = (props: ChooseAnArticleStepProps) => {
  const { onComplete, onSelect, topArticles } = props
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null)
  const [isComplete, setIsComplete] = useState(false)
  const [hideExtra, setHideExtra] = useState(false)
  const [isTyping, setIsTyping] = useState(true)
  const t = typer.useSimpleTyper({
    phrase: 'Which of these would you like to use for inspiration?',
    delay: 100,
    onComplete: () => {
      setIsTyping(false)
    }
  })

  const selectedArticle = useMemo(() => topArticles.find(article => article.id === selectedArticleId), [selectedArticleId, topArticles])
  const selectedUrl = selectedArticle?.url
  const articlesToShow = useMemo(() => (hideExtra && selectedArticle) ? [selectedArticle] : topArticles.slice(0, 3), [topArticles, hideExtra])

  return (
    <div>
      <span className="block text-sm" ref={t.ref} />
      <div className="mt-4" data-boop="hi">
        {articlesToShow.map((article, index) => (
          <ArticleBar key={article.id} visible={isComplete ? (selectedArticleId === article.id) : !isTyping} offset={index + 1}>
            <RadioButton checked={selectedArticleId === article.id} />
            <Favicon domain={article.url} alt={article.title} />
            <input type="radio" className="hidden" name="article" value={article.id} checked={selectedArticleId === article.id} onChange={() => setSelectedArticleId(article.id)} />
            <ArticleTitleSection>
              <ArticleTitle href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</ArticleTitle>
              <ArticleSubTitle>{article.url}</ArticleSubTitle>
            </ArticleTitleSection>
          </ArticleBar>
        ))}
      </div>
      {!hideExtra && (
        <GenerateButton
          size="sm"
          visible={!isTyping}
          onClick={async () => {
            onSelect(selectedUrl || '')
            setIsComplete(true)
            onComplete()
            setTimeout(() => {
              setHideExtra(true)
            }, 500)
          }}
        >
          Generate
        </GenerateButton>  
      )}   
    </div>
  )
}
