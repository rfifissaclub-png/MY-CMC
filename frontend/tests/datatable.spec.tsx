import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { DataTable } from '../src/components/DataTable'

type Row = { id: number; name: string }

const rows: Row[] = Array.from({ length: 25 }).map((_, i) => ({ id: i + 1, name: `Item ${i + 1}` }))
const columns = [{ key: 'name', header: 'Name', render: (r: Row) => r.name }]

describe('DataTable', () => {
  it('paginates and navigates pages', () => {
    render(<DataTable rows={rows} columns={columns} perPage={10} />)

    expect(screen.getByText(/Page 1/)).toBeInTheDocument()

    const next = screen.getByLabelText('Next page')
    fireEvent.click(next)

    expect(screen.getByText(/Page 2/)).toBeInTheDocument()
  })

  it('renders empty state when no rows', () => {
    render(<DataTable rows={[]} columns={columns} emptyState={<div>Empty</div>} />)
    expect(screen.getByText('Empty')).toBeInTheDocument()
  })

  it('toggles column visibility and persists state', () => {
    const multiColumns = [
      { key: 'name', header: 'Name' },
      { key: 'status', header: 'Status' },
    ]
    render(<DataTable rows={rows} columns={multiColumns} storageKey="test-table" totalItems={rows.length} />)

    expect(screen.getByText('Name')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Toggle columns' }))
    const nameCheckbox = screen.getByLabelText('Name')
    fireEvent.click(nameCheckbox)

    expect(screen.queryByRole('columnheader', { name: 'Name' })).not.toBeInTheDocument()
    expect(window.localStorage.getItem('test-table:hiddenColumns')).toContain('name')
  })
})
