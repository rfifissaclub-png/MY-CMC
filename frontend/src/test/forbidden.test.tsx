import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { ForbiddenPage } from '../pages/ForbiddenPage'
import { I18nProvider } from '../contexts/I18nContext'

describe('ForbiddenPage', () => {
  it('renders 403 message', () => {
    const view = render(
      <I18nProvider>
        <ForbiddenPage />
      </I18nProvider>
    )
    expect(view.getByText('403')).toBeInTheDocument()
  })
})
