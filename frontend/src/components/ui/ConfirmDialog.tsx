import Modal from './Modal'
import { Button } from './Button'
import { motion } from 'framer-motion'
import { useId } from 'react'

export function ConfirmDialog({ open, title, description, onCancel, onConfirm }: {
  open: boolean
  title?: string
  description?: string
  onCancel: () => void
  onConfirm: () => void
}) {
  const titleId = useId()
  const descriptionId = useId()
  return (
    <Modal open={open} onClose={onCancel} titleId={titleId} descriptionId={description ? descriptionId : undefined}>
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {title && <h3 id={titleId} className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>}
        {description && <p id={descriptionId} className="text-sm text-slate-600 dark:text-slate-300">{description}</p>}
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm}>Confirm</Button>
        </div>
      </motion.div>
    </Modal>
  )
}

export default ConfirmDialog
