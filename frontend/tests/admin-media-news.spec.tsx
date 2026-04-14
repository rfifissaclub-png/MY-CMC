import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nProvider } from '../src/contexts/I18nContext'
import { ToastProvider } from '../src/contexts/ToastContext'
import { MediaLibraryPage } from '../src/pages/admin/MediaLibraryPage'
import { PublicNewsPage } from '../src/pages/admin/PublicNewsPage'
import { vi } from 'vitest'

vi.mock('../src/lib/api', () => ({
  mediaApi: {
    list: vi.fn(async () => ({ data: [] })),
    upload: vi.fn(),
    remove: vi.fn(),
  },
  newsAdminApi: {
    list: vi.fn(async () => ({ data: [] })),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

describe('Admin media and news pages', () => {
  it('renders media library header', async () => {
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <I18nProvider>
          <ToastProvider>
            <MediaLibraryPage />
          </ToastProvider>
        </I18nProvider>
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('heading', { name: /Media|مكتبة الوسائط|Media library/i })).toBeInTheDocument()
  })

  it('renders public news header', async () => {
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <I18nProvider>
          <ToastProvider>
            <PublicNewsPage />
          </ToastProvider>
        </I18nProvider>
      </QueryClientProvider>,
    )

    expect(await screen.findByText(/Public news|Actualites publiques|أخبار عامة/i)).toBeInTheDocument()
  })
})
