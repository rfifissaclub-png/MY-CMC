import React from 'react'
import { render, screen } from '@testing-library/react'
import ForbiddenPage from '../src/pages/ForbiddenPage'
import { I18nProvider } from '../src/contexts/I18nContext'

describe('403 page', () => {
  it('renders forbidden message', () => {
    render(
      <I18nProvider>
        <ForbiddenPage />
      </I18nProvider>
    )
    expect(screen.getByText(/403/)).toBeInTheDocument()
  })
})
