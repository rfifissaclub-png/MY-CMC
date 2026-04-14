import React from 'react'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nProvider } from '../src/contexts/I18nContext'
import { ToastProvider } from '../src/contexts/ToastContext'
import { UsersPage } from '../src/pages/UsersPage'
import { vi } from 'vitest'

vi.mock('../src/lib/api', () => ({
  usersApi: {
    list: vi.fn(async () => ({
      data: [
        { id: 1, name: 'Admin', email: 'admin@cmc.local', status: 'active', roles: ['Admin'] },
      ],
    })),
    create: vi.fn(),
    update: vi.fn(),
    deactivate: vi.fn(),
    reactivate: vi.fn(),
    resetPassword: vi.fn(),
  },
  rbacApi: {
    roles: vi.fn(async () => ({
      data: [{ id: 1, name: 'Admin' }],
    })),
  },
  academicApi: {
    groupes: vi.fn(async () => ({
      data: [{ id: 1, name: 'G1' }],
    })),
  },
}))

describe('Users page', () => {
  it('renders create user action', async () => {
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <I18nProvider>
          <ToastProvider>
            <UsersPage />
          </ToastProvider>
        </I18nProvider>
      </QueryClientProvider>,
    )

    expect(await screen.findByText(/Creer un utilisateur|Create user/i)).toBeInTheDocument()
  })
})
