import { useState, useEffect } from 'react'
import { PlayIcon } from 'lucide-react'
import { styled } from '@chatrank/styled'
import { LegacyDialog as Dialog } from '@chatrank/ui-kit'

const VideoContainer = styled.div('flex items-center justify-center')
const VideoView = styled.button('max-lg:w-[26em] max-lg:h-[15em] lg:w-[13em] lg:h-[7em] rounded-lg bg-gray-200 flex items-center justify-center overflow-hidden relative group cursor-pointer')
const VideoImage = styled.img('w-full h-full object-cover rounded-lg')
const VideoPlayButton = styled.component(PlayIcon)('w-12 h-12 text-white')
const VideoPlayButtonContainer = styled.div('absolute bg-black/50 group-hover:bg-black/30 left-0 top-0 w-full h-full flex items-center justify-center transition-all duration-300 ease-in-out')

type VideoPlayerProps = {
  videoUrl: string
  placeholderImageUrl: string
  className?: string
}

const baseVideoDimensions = { width: 560, height: 315 }

export const VideoPlayer = (props: VideoPlayerProps) => {
  const {
    videoUrl,
    placeholderImageUrl,
    className
  } = props

  const [isOpen, setIsOpen] = useState(false)
  const [basis, setBasis] = useState(1)
  useEffect(() => {
    const handleResize = () => {
      const windowSize = { width: window.innerWidth, height: window.innerHeight }
      const wBasis = windowSize.width / baseVideoDimensions.width
      const hBasis = windowSize.height / baseVideoDimensions.height
      setBasis(Math.min(wBasis, hBasis) * (windowSize.width < 1024 ? 0.98 : 0.75))
    }

    window.addEventListener('resize', handleResize)

    handleResize()

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [setBasis])

  return (
    <VideoContainer className={className}>
      <VideoView onClick={() => setIsOpen(true)}>
        <VideoImage src={placeholderImageUrl} />
        <VideoPlayButtonContainer>
          <VideoPlayButton />
        </VideoPlayButtonContainer>
      </VideoView>
      {isOpen && (
        <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
          <Dialog.Panel
            noSizing
            noPadding
            style={{
              width: baseVideoDimensions.width * basis,
              height: baseVideoDimensions.height * basis + 10,
              paddingBottom: 10
            }}
            className="!bg-black"
          >
            <iframe
              title="YouTube video player"
              width={baseVideoDimensions.width * basis}
              height={baseVideoDimensions.height * basis}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              style={{ background: 'transparent' }}
              className='w-full h-full'
              src={videoUrl}
            />
          </Dialog.Panel>
        </Dialog>
      )}
    </VideoContainer>
  )
}