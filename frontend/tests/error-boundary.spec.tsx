import { render, screen } from '@testing-library/react'
import { ErrorBoundary } from '../src/components/ErrorBoundary'
import { I18nProvider } from '../src/contexts/I18nContext'

function Boom() {
  throw new Error('boom')
}

describe('ErrorBoundary', () => {
  it('renders 500 page on error', () => {
    render(
      <I18nProvider>
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      </I18nProvider>,
    )

    expect(screen.getByText(/erreur serveur|server error/i)).toBeInTheDocument()
  })
})
