import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import SignedDownloadButton from '../src/components/ui/SignedDownloadButton'
import * as api from '../src/lib/api'
import { ToastProvider } from '../src/contexts/ToastContext'
import { I18nProvider } from '../src/contexts/I18nContext'

describe('SignedDownloadButton', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('calls documentsApi.download and opens url', async () => {
    const fakeResponse = { data: { url: 'https://files.local/file.pdf' } }
    vi.spyOn(api.documentsApi, 'download').mockResolvedValue(fakeResponse as any)
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(
      <I18nProvider>
        <ToastProvider>
          <SignedDownloadButton id={5}>DL</SignedDownloadButton>
        </ToastProvider>
      </I18nProvider>,
    )

    await userEvent.click(screen.getByText('DL'))

    expect(api.documentsApi.download).toHaveBeenCalledWith(5)
    expect(openSpy).toHaveBeenCalledWith('https://files.local/file.pdf', '_blank')
  })
})
