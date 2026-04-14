import { useCallback, useMemo, useState } from 'react'

type DropzoneProps = {
  accept?: string
  label: string
  hint?: string
  onFile: (file: File) => void
  disabled?: boolean
}

export function Dropzone({ accept, label, hint, onFile, disabled }: DropzoneProps) {
  const [dragging, setDragging] = useState(false)

  const handleFile = useCallback(
    (file?: File | null) => {
      if (!file || disabled) return
      onFile(file)
    },
    [disabled, onFile],
  )

  const borderClass = useMemo(
    () => (dragging ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-slate-800'),
    [dragging],
  )

  return (
    <label
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center text-sm transition ${borderClass} ${
        disabled ? 'opacity-60 cursor-not-allowed' : ''
      }`}
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        if (disabled) return
        handleFile(event.dataTransfer?.files?.[0])
      }}
    >
      <input
        type="file"
        accept={accept}
        className="hidden"
        disabled={disabled}
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
      <span className="font-semibold text-slate-900 dark:text-white">{label}</span>
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  )
}
