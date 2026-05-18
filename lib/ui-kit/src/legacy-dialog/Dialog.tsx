import clsx from 'clsx'
import {
  Dialog as HeadlessDialog,
  DialogProps as HeadlessDialogProps,
  DialogPanel as HeadlessDialogPanel,
  DialogPanelProps as HeadlessDialogPanelProps,
  DialogTitle as HeadlessDialogTitle,
  DialogTitleProps as HeadlessDialogTitleProps,
} from '@headlessui/react'
import { JSX } from 'react'

type DialogProps = {
  children: React.ReactNode
  containerClassName?: string
  onSubmit?: () => void
} & Omit<HeadlessDialogProps, 'children'>

const DialogContainer = (props: DialogProps): JSX.Element => {
  const { className, onSubmit, containerClassName, children, ...rest } = props

  const Tag = onSubmit ? 'form' : 'div'
  const maybeOnSubmit = onSubmit ? {
    onSubmit(e: { preventDefault: () => void }) {
      e.preventDefault()
      onSubmit()
    }
  } : {}

  return (
    <HeadlessDialog className={clsx('relative z-50', containerClassName)} {...rest}>
      <Tag
        className={clsx("fixed inset-0 flex w-screen items-center justify-center md:p-4 bg-black bg-opacity-50", className)}
        {...maybeOnSubmit}
      >
        {children}
      </Tag>
    </HeadlessDialog>
  )
}

DialogContainer.displayName = 'Dialog'

type PanelProps = {
  noPadding?: boolean
  noSizing?: boolean
} & HeadlessDialogPanelProps

const Panel = (props: PanelProps) => {
  const { className, noPadding, noSizing, ...rest } = props
  return (
    <HeadlessDialogPanel
      className={clsx(
        'overflow-hidden md:rounded-2xl bg-white text-left shadow-xl transition-all',
        {
          'p-6': !noPadding,
          'w-full max-w-lg max-md:w-screen max-md:h-dvh md:h-[80vh]': !noSizing,
        },
        className
      )}
      {...rest}
    />
  )
}

type TitleProps = HeadlessDialogTitleProps

const Title = (props: TitleProps) => {
  const { className, ...rest } = props
  return (
    <HeadlessDialogTitle
      className={clsx(
        'text-lg font-medium leading-6 text-gray-900',
        className
      )}
      {...rest}
    />
  )
}

export const LegacyDialog = Object.assign(DialogContainer, {
  Panel,
  Title
})
