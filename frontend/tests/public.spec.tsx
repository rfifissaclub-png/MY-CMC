import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nProvider } from '../src/contexts/I18nContext'
import { ThemeProvider } from '../src/contexts/ThemeContext'
import { PublicLayout } from '../src/components/PublicLayout'
import { HomePage } from '../src/pages/public/HomePage'
import { GalleryPage } from '../src/pages/public/GalleryPage'
import { vi } from 'vitest'

vi.mock('../src/lib/api', () => ({
  publicApi: {
    media: vi.fn(async () => ({ data: [] })),
    albums: vi.fn(async () => ({ data: [] })),
  },
}))

describe('public site', () => {
  it('renders home CTA', () => {
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <I18nProvider>
            <MemoryRouter>
              <PublicLayout>
                <HomePage />
              </PublicLayout>
            </MemoryRouter>
          </I18nProvider>
        </ThemeProvider>
      </QueryClientProvider>,
    )

    expect(screen.getByText('Acceder a la plateforme')).toBeInTheDocument()
    expect(screen.getByText('Galerie')).toBeInTheDocument()
  })

  it('renders gallery filters', async () => {
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <I18nProvider>
            <MemoryRouter>
              <PublicLayout>
                <GalleryPage />
              </PublicLayout>
            </MemoryRouter>
          </I18nProvider>
        </ThemeProvider>
      </QueryClientProvider>,
    )

    expect(await screen.findByText('Tous les albums')).toBeInTheDocument()
    expect(screen.getByText('Reinitialiser')).toBeInTheDocument()
  })
})
