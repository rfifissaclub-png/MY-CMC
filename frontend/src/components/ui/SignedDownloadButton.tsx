import React from 'react'
import { documentsApi } from '../../lib/api'
import { Button } from './Button'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'

export function SignedDownloadButton({ id, children, className }: { id: number; children?: React.ReactNode; className?: string }) {
  const { push } = useToast()
  const { t } = useI18n()

  const handle = async () => {
    try {
      const res = await documentsApi.download(id)
      const url = res.data?.url
      if (url) {
        window.open(url, '_blank')
        push(t('common.downloadStarted'), 'success')
      } else {
        push(t('common.downloadUnavailable'), 'error')
      }
    } catch {
      push(t('common.downloadFailed'), 'error')
    }
  }

  return (
    <Button variant="secondary" onClick={handle} className={className}>
      {children ?? t('common.download')}
    </Button>
  )
}

export default SignedDownloadButton
