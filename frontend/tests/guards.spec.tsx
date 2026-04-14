import React from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { vi } from 'vitest'

// Mock useAuth to simulate unauthenticated user
vi.mock('../src/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false }),
}))

import { ProtectedRoute } from '../src/routes/ProtectedRoute'

describe('guards', () => {
  it('ProtectedRoute redirects to login when unauthenticated', () => {
    render(
      <MemoryRouter initialEntries={["/protected"]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected</div>} />
          </Route>
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('Login')).toBeInTheDocument()
  })
})
