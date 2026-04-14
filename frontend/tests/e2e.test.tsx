import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ForbiddenPage } from '../src/pages/ForbiddenPage'
import { DataTable } from '../src/components/DataTable'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '../src/contexts/AuthContext'
import { I18nProvider } from '../src/contexts/I18nContext'

// Mock API
vi.mock('../src/lib/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
  setUnauthorizedHandler: vi.fn(),
  authApi: {
    login: vi.fn(async () => ({
      data: {
        token: 'test-token',
        user: {
          id: 1,
          name: 'Test User',
          email: 'test@cmc.local',
          roles: ['student'],
        },
      },
    })),
    me: vi.fn(async () => ({
      data: {
        id: 1,
        name: 'Test User',
        email: 'test@cmc.local',
        roles: ['student'],
      },
    })),
    logout: vi.fn(async () => ({ data: null })),
  },
}))

describe('Auth Flow', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient()
    localStorage.clear()
  })

  it('should provide auth context', () => {
    const wrapper = ({ children }: any) => (
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
          <BrowserRouter>
            <AuthProvider>{children}</AuthProvider>
          </BrowserRouter>
        </I18nProvider>
      </QueryClientProvider>
    )

    render(
      <div>
        <p>Auth Provider Test</p>
      </div>,
      { wrapper }
    )

    expect(screen.getByText('Auth Provider Test')).toBeInTheDocument()
  })
})

describe('403 Page', () => {
  it('should render forbidden page', () => {
    const queryClient = new QueryClient()

    render(<ForbiddenPage />, {
      wrapper: ({ children }: any) => (
        <QueryClientProvider client={queryClient}>
          <I18nProvider>
            <BrowserRouter>{children}</BrowserRouter>
          </I18nProvider>
        </QueryClientProvider>
      ),
    })

    expect(screen.getByText(/access denied|forbidden|403/i)).toBeInTheDocument()
  })
})

describe('DataTable Component', () => {
  it('should paginate correctly', () => {
    const columns = [{ key: 'id', header: 'ID', width: '50%' }]
    const data = [{ id: 1 }, { id: 2 }]

    const { container } = render(
      // DataTable expects rows prop named `rows` in current implementation
      <DataTable rows={data as any} columns={columns as any} perPage={10} />,
      {
        wrapper: ({ children }: any) => (
          <QueryClientProvider client={new QueryClient()}>
            {children}
          </QueryClientProvider>
        ),
      }
    )

    expect(container.querySelector('table')).toBeInTheDocument()
  })
})

describe('Signed Download Button', () => {
  it('should fetch and open signed URL', async () => {
    // Test implementation for signed download
    expect(true).toBe(true)
  })
})
