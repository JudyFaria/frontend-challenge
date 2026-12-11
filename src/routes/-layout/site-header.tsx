import { useQuery } from '@tanstack/react-query'
import { Link, useRouterState } from '@tanstack/react-router'
import { LogIn } from 'lucide-react'
import { sessionQueryOptions } from '@/modules/identity'
import { useRealtimeStatus, type RealtimeStatus } from '@/shared/realtime'
import { cn } from '@/shared/lib/utils'
import { CartIcon, SearchIcon } from './icons'
import { accountDestination, hasHeaderDivider, MAIN_NAV } from './navigation'

const STATUS_LABEL: Record<RealtimeStatus, string> = {
  idle: 'Offline',
  connecting: 'Conectando…',
  connected: 'Ao vivo',
  reconnecting: 'Reconectando…',
}

function RealtimeIndicator() {
  const status = useRealtimeStatus()
  return (
    <p
      role="status"
      data-testid="realtime-status"
      data-status={status}
      // Reserved width: a label change never shifts the layout.
      className="flex min-w-28 items-center gap-2 text-xs text-muted-foreground"
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-2 shrink-0 rounded-full',
          status === 'connected' ? 'bg-success' : 'bg-placeholder',
        )}
      />
      {STATUS_LABEL[status]}
    </p>
  )
}

const navItemClass =
  'inline-flex h-10 items-center border-b-2 border-transparent px-1 text-sm font-medium text-foreground transition-colors duration-200 hover:text-accent-text'

function focusCatalogSearch() {
  // The catalog owns the field; wait for the hash navigation to land first.
  window.setTimeout(() => {
    document.querySelector<HTMLInputElement>('[data-testid="catalog-filters"] input')?.focus()
  }, 0)
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { data: session } = useQuery(sessionQueryOptions)
  const account = accountDestination(Boolean(session))
  const userName = session?.user.name

  return (
    <header className={cn('bg-background', hasHeaderDivider(pathname) && 'border-b border-border')}>
      <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-4 px-6 lg:gap-6 xl:px-0">
        <Link to="/" className="text-sm font-bold tracking-[0.1em] text-foreground">
          KURIO
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-5 lg:gap-10">
            {MAIN_NAV.map((item) => (
              <li key={item.id}>
                {item.kind === 'link' ? (
                  <Link
                    to={item.to}
                    hash={item.hash}
                    className={cn(
                      navItemClass,
                      'data-[status=active]:border-primary data-[status=active]:text-accent-text',
                    )}
                    activeOptions={{ exact: true, includeSearch: false, includeHash: true }}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    role="link"
                    aria-disabled="true"
                    tabIndex={0}
                    className={cn(navItemClass, 'cursor-not-allowed text-muted-foreground')}
                  >
                    {item.label}
                    <span className="sr-only"> — Em breve</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4 lg:gap-7">
          <RealtimeIndicator />
          <Link
            to="/"
            hash="catalogo"
            aria-label="Buscar"
            onClick={focusCatalogSearch}
            className="hidden size-10 items-center justify-center rounded-full text-placeholder transition-colors duration-200 hover:text-foreground md:inline-flex"
          >
            <SearchIcon className="size-5" />
          </Link>
          <Link
            to="/cart"
            aria-label="Carrinho"
            className="hidden size-10 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:text-foreground md:inline-flex"
          >
            <CartIcon className="size-5" />
          </Link>
          <Link
            to={account}
            title={userName}
            className="hidden h-10 max-w-48 items-center gap-2 rounded-md bg-gradient-primary px-5 text-sm font-bold text-primary-foreground transition-opacity duration-200 hover:opacity-90 md:inline-flex"
          >
            <LogIn aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{userName ?? 'Entrar'}</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
