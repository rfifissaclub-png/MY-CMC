import { describe, expect, it } from 'vitest'
import { paginate } from '../utils/paginate'

describe('paginate', () => {
  it('returns expected page slice', () => {
    const rows = [1, 2, 3, 4, 5, 6]
    expect(paginate(rows, 2, 2)).toEqual([3, 4])
  })
})
