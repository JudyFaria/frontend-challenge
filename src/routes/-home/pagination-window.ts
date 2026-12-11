export type PageItem = number | 'gap'

/** 1 … current±1 … last. A gap that would hide a single page shows that page instead. */
export function paginationWindow(page: number, totalPages: number): Array<PageItem> {
  const wanted = new Set([1, page - 1, page, page + 1, totalPages])
  const pages = [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
  const withGaps: Array<PageItem> = []
  pages.forEach((current, index) => {
    const previous = pages[index - 1]
    if (previous !== undefined) {
      if (current - previous === 2) withGaps.push(previous + 1)
      else if (current - previous > 2) withGaps.push('gap')
    }
    withGaps.push(current)
  })
  return withGaps
}
