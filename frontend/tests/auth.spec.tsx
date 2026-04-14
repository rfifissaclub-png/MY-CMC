import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { AuthProvider, useAuth } from '../src/contexts/AuthContext'
import * as api from '../src/lib/api'

// simple test component to exercise login
function TestLogin() {
  const { user, login } = useAuth()
  return (
    <div>
      <div>user:{user ? user.email : 'none'}</div>
      <button onClick={() => void login('a@b.com', 'secret')}>login</button>
    </div>
  )
}

describe('auth flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('login updates user in context', async () => {
    const fakeUser = { id: 1, name: 'Test', email: 'a@b.com', roles: [] }
    vi.spyOn(api.authApi, 'login').mockResolvedValue({ data: { user: fakeUser } } as any)
    vi.spyOn(api.authApi, 'me').mockResolvedValue({ data: fakeUser } as any)

    render(
      <AuthProvider>
        <TestLogin />
      </AuthProvider>,
    )

    expect(screen.getByText(/user:none/)).toBeInTheDocument()
    await userEvent.click(screen.getByText('login'))

    await waitFor(() => expect(screen.getByText(/user:a@b.com/)).toBeInTheDocument())
  })
})
