import { useRef, useState } from 'react'
import { Button } from './Button'
import { motion, AnimatePresence } from 'framer-motion'

export function FileUpload({ onChange, accept, maxSize = 5_000_000 }: { onChange: (file: File) => void; accept?: string; maxSize?: number }) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const handle = (file?: File) => {
    if (!file) return
    if (file.size > maxSize) {
      setError(`File too large. Max ${(maxSize / 1_000_000).toFixed(1)} MB`)
      return
    }
    setError(null)
    setFileName(file.name)
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setPreview(url)
    }
    onChange(file)
  }

  return (
    <div>
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/70">
        <Button onClick={() => inputRef.current?.click()} variant="secondary">Choose file</Button>
        <div className="text-xs text-slate-500">
          {fileName ? <span className="font-semibold text-slate-700 dark:text-slate-200">{fileName}</span> : 'Max size: ' + (maxSize / 1_000_000).toFixed(1) + ' MB'}
        </div>
        <AnimatePresence>
          {preview && (
            <motion.img
              src={preview}
              alt="preview"
              className="h-10 w-10 rounded-lg object-cover shadow-sm"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            />
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            className="mt-2 text-sm text-red-600"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default FileUpload
