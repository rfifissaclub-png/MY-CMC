import type { ReactElement } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info' | 'warning'

export function Toast({ message, type = 'info', onClose }: { message: string; type?: ToastType; onClose: () => void }) {
  const variants: Record<ToastType, string> = {
    success: 'bg-gradient-to-r from-emerald-500 to-green-500 text-white',
    error: 'bg-gradient-to-r from-red-500 to-rose-500 text-white',
    info: 'bg-gradient-to-r from-blue-500 to-sky-500 text-white',
    warning: 'bg-gradient-to-r from-amber-400 to-orange-400 text-white',
  }

  const icons: Record<ToastType, ReactElement> = {
    success: <CheckCircle className="w-5 h-5" />,
    error: <XCircle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
    warning: <AlertTriangle className="w-5 h-5" />,
  }

  return (
    <AnimatePresence>
      <motion.div
        role="alert"
        layout
        initial={{ opacity: 0, x: 120, scale: 0.95, y: -8 }}
        animate={{ opacity: 1, x: 0, scale: 1, y: 0 }}
        exit={{ opacity: 0, x: 120, scale: 0.97, y: -8 }}
        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
        className={`rounded-2xl px-5 py-4 text-sm font-medium shadow-2xl ring-1 ring-white/30 ${variants[type]} cursor-pointer backdrop-blur-md flex items-center gap-3 relative group`}
        onClick={onClose}
      >
        {icons[type]}
        <span className="flex-1">{message}</span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onClose()
          }}
          className="opacity-70 hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-white/20"
          aria-label="Close toast"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  )
}
