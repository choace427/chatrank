import { useId, useRef, useState } from 'react';
import { styled } from '@chatrank/styled'
import { useLifecycle } from '@/util/useLifecycle'

const LoaderPage = styled.div('h-[100vh] w-full bg-white')

export const LoadingEditor = () => {
  return (
    <LoaderPage />
  )
}

const makeEditor = async (editorId: string) => {
  const { default: EditorJS } = await import('@editorjs/editorjs')
  const editor =  new EditorJS({
    holder: editorId,
    placeholder: 'Write a story',
    data: JSON.parse(localStorage.getItem('editorjs') ?? 'null') ?? null,
    onChange: (api, event) => {
      editor.save()
        .then((data) => {
          console.log('editor changed', api, event, data)
          localStorage.setItem('editorjs', JSON.stringify(data))
        })
    }
  })

  return editor
}

type EditorJS = Awaited<ReturnType<typeof makeEditor>>

export const RichTextEditor = () => {
  const editorId = useId()
  const [isLoaded, setIsLoaded] = useState(false)
  const editor = useRef<EditorJS | null>(null)
  useLifecycle(() => {
    makeEditor(editorId).then(ed => {
      editor.current = ed
      setIsLoaded(true)
    })
    return () => {
      editor.current?.destroy()
      editor.current = null
    }
  })

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .ce-block__content, .ce-toolbar__content { max-width:calc(100% - 80px) !important; } .cdx-block { max-width: 100% !important; }
          `
        }}
      />
      {isLoaded ? null : <LoadingEditor />}      
      <div id={editorId} />
    </>
  )
}
