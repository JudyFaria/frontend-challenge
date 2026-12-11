import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { goToPage } from '@/modules/catalog'
import { cn } from '@/shared/lib/utils'
import { paginationWindow } from './pagination-window'

/** Real links (crawlable, open-in-new-tab, history-friendly); only `page` changes. */
export function CatalogPagination({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null

  const linkClass =
    'inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-full px-3 text-sm font-semibold outline-none hover:bg-card focus-visible:ring-[3px] focus-visible:ring-ring/50'

  return (
    <nav aria-label="Paginação" className="flex items-center justify-center gap-2">
      <ol className="flex items-center gap-1">
        {paginationWindow(page, totalPages).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                from="/"
                to="."
                search={(prev) => goToPage(prev, item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Página ${item}`}
                className={cn(
                  linkClass,
                  item === page && 'bg-primary text-primary-foreground hover:bg-primary',
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ol>
      {page < totalPages && (
        <Link
          from="/"
          to="."
          search={(prev) => goToPage(prev, page + 1)}
          aria-label="Próxima"
          className={linkClass}
          rel="next"
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </Link>
      )}
    </nav>
  )
}
