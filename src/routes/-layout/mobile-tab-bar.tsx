import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { sessionQueryOptions } from '@/modules/identity'
import { CartIcon, HomeIcon, UserIcon } from './icons'
import { accountDestination, TAB_BAR } from './navigation'

const tabClass =
  'flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium text-muted-foreground transition-colors duration-200 data-[status=active]:text-accent-text'

const activeProps = { 'aria-current': 'page' as const }

/** Fixed tab bar for < 768 px. Only destinations that exist in the domain. */
export function MobileTabBar() {
  const { data: session } = useQuery(sessionQueryOptions)
  const account = accountDestination(Boolean(session))
  const label = (id: (typeof TAB_BAR)[number]['id']) => TAB_BAR.find((tab) => tab.id === id)!.label

  return (
    <nav
      aria-label="Navegação móvel"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 border-t border-border bg-card md:hidden"
    >
      <Link
        to="/"
        className={tabClass}
        activeOptions={{ exact: true, includeSearch: false }}
        activeProps={activeProps}
      >
        <HomeIcon className="size-5" />
        {label('home')}
      </Link>
      <Link to="/cart" className={tabClass} activeProps={activeProps}>
        <CartIcon className="size-5" />
        {label('cart')}
      </Link>
      <Link to={account} className={tabClass} activeProps={activeProps}>
        <UserIcon className="size-5" />
        {label('account')}
      </Link>
    </nav>
  )
}
