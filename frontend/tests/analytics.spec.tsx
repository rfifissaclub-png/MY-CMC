import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nProvider } from '../src/contexts/I18nContext'
import { ThemeProvider } from '../src/contexts/ThemeContext'
import { ToastProvider } from '../src/contexts/ToastContext'
import { AnalyticsPage } from '../src/pages/AnalyticsPage'
import { vi } from 'vitest'

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Line: () => <div />,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => <div />,
  CartesianGrid: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  Tooltip: () => <div />,
}))

describe('Analytics page', () => {
  it('renders analytics title and export buttons', () => {
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <I18nProvider>
            <ToastProvider>
              <MemoryRouter>
                <AnalyticsPage />
              </MemoryRouter>
            </ToastProvider>
          </I18nProvider>
        </ThemeProvider>
      </QueryClientProvider>,
    )

    expect(screen.getByText('Analytics avancés')).toBeInTheDocument()
    expect(screen.getByText('Exporter PDF')).toBeInTheDocument()
    expect(screen.getByText('Exporter Excel')).toBeInTheDocument()
  })
})
