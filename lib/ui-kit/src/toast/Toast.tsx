import { useEffect, useState } from 'react'
import { Portal } from 'radix-ui'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import { create } from 'zustand'
import clsx from 'clsx'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastOptions {
  type?: ToastType
  duration?: number
  description?: string
}

interface ToastItem {
  id: string
  message: string
  type: ToastType
  description?: string
}

interface ToastStore {
  toasts: ToastItem[]
  addToast: (toast: ToastItem) => void
  removeToast: (id: string) => void
}

const TOAST_LIMIT = 3
const TOAST_GAP = 16
const TOAST_HEIGHT = 64
const DEFAULT_DURATION = 5000

const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) => 
    set((state) => ({
      toasts: [toast, ...state.toasts].slice(0, TOAST_LIMIT)
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }))
}))

const ToastIcon = ({ type }: { type: ToastType }) => {
  switch (type) {
    case 'success':
      return <CheckCircle className="h-5 w-5 text-green-500" />
    case 'error':
      return <XCircle className="h-5 w-5 text-red-500" />
    case 'warning':
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />
    case 'info':
      return <Info className="h-5 w-5 text-blue-500" />
  }
}

const ToastItem = ({ toast, index }: { toast: ToastItem; index: number }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const removeToast = useToastStore((state) => state.removeToast)
  
  useEffect(() => {
    const timer = setTimeout(() => {
      removeToast(toast.id)
    }, DEFAULT_DURATION)
    
    return () => clearTimeout(timer)
  }, [toast.id, removeToast])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      onClick={() => setIsExpanded(!isExpanded)}
      className={clsx(
        'fixed right-4 flex items-start gap-3 rounded-lg bg-white p-4 shadow-lg',
        'cursor-pointer transition-all duration-200',
        'border border-gray-200',
        isExpanded ? 'z-50' : `z-${40 - index}`
      )}
      style={{
        top: isExpanded ? 16 : 16 + index * (TOAST_HEIGHT + TOAST_GAP),
        width: 380,
        minHeight: TOAST_HEIGHT,
      }}
    >
      <ToastIcon type={toast.type} />
      <div className="flex-1 pr-6">
        <p className="text-sm font-medium text-gray-900">{toast.message}</p>
        {toast.description && (
          <p className={clsx(
            'mt-1 text-sm text-gray-500',
            !isExpanded && 'line-clamp-1'
          )}>
            {toast.description}
          </p>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation()
          removeToast(toast.id)
        }}
        className="absolute right-4 top-4 text-gray-400 hover:text-gray-500"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  )
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  
  return (
    <Portal.Root>
      <AnimatePresence>
        {toasts.map((toast, i) => (
          <ToastItem key={toast.id} toast={toast} index={i} />
        ))}
      </AnimatePresence>
    </Portal.Root>
  )
}

function createToast(message: string, options: ToastOptions = {}) {
  const id = Math.random().toString(36).slice(2)
  useToastStore.getState().addToast({
    id,
    message,
    type: options.type || 'info',
    description: options.description,
  })
}

export const toast = {
  success: (message: string, options?: Omit<ToastOptions, 'type'>) => 
    createToast(message, { ...options, type: 'success' }),
  error: (message: string, options?: Omit<ToastOptions, 'type'>) => 
    createToast(message, { ...options, type: 'error' }),
  info: (message: string, options?: Omit<ToastOptions, 'type'>) => 
    createToast(message, { ...options, type: 'info' }),
  warning: (message: string, options?: Omit<ToastOptions, 'type'>) => 
    createToast(message, { ...options, type: 'warning' }),
}
