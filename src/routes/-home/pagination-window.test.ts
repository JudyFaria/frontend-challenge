import { describe, expect, it } from 'vitest'
import { paginationWindow } from './pagination-window'

describe('paginationWindow', () => {
  it('lists every page when there are few', () => {
    expect(paginationWindow(1, 4)).toEqual([1, 2, 3, 4])
  })

  it('shows 1 … current±1 … last with many pages', () => {
    expect(paginationWindow(1, 8)).toEqual([1, 2, 'gap', 8])
    expect(paginationWindow(5, 9)).toEqual([1, 'gap', 4, 5, 6, 'gap', 9])
    expect(paginationWindow(8, 8)).toEqual([1, 'gap', 7, 8])
  })

  it('does not hide a single page behind an ellipsis', () => {
    expect(paginationWindow(3, 8)).toEqual([1, 2, 3, 4, 'gap', 8])
    expect(paginationWindow(6, 8)).toEqual([1, 'gap', 5, 6, 7, 8])
  })
})
