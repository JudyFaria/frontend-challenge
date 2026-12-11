import { Link } from '@tanstack/react-router'

const SOON = 'Em breve'

type FooterLink =
  { label: string; to: '/profile' } | { label: string; category: string } | { label: string }

const COLUMNS: readonly { title: string; links: readonly FooterLink[] }[] = [
  {
    title: 'Meu perfil',
    links: [
      { label: 'Meu perfil', to: '/profile' },
      { label: 'Minha coleção' },
      { label: 'Atividade' },
      { label: 'Estúdio do criador' },
      { label: 'Lista de interesse' },
    ],
  },
  {
    title: 'Central de ajuda',
    links: [
      { label: 'Central de ajuda' },
      { label: 'Como comprar NFTs' },
      { label: 'Carteira e segurança' },
      { label: 'Política do mercado' },
      { label: 'Denunciar item' },
    ],
  },
  {
    title: 'Coleções',
    links: [
      { label: 'Arte digital', category: 'digital-art' },
      { label: 'Fotografia', category: 'photography' },
      { label: 'Música', category: 'music' },
      { label: 'Arte 3D', category: '3d-art' },
      { label: 'Utilidade', category: 'utility' },
    ],
  },
]

const SOCIALS = [
  { label: 'Facebook', abbr: 'fb' },
  { label: 'Instagram', abbr: 'ig' },
  { label: 'X (Twitter)', abbr: 'X' },
  { label: 'LinkedIn', abbr: 'in' },
  { label: 'YouTube', abbr: 'yt' },
] as const

const WALLETS = ['MetaMask', 'WalletConnect', 'Coinbase'] as const

const linkClass =
  'text-sm text-muted-foreground transition-colors duration-200 hover:text-accent-text'

function SoonText({ children }: { children: string }) {
  return (
    <span aria-disabled="true" className="cursor-not-allowed text-sm text-placeholder">
      {children}
      <span className="sr-only"> — {SOON}</span>
    </span>
  )
}

function FooterItem({ link }: { link: FooterLink }) {
  if ('to' in link) {
    return (
      <Link to={link.to} className={linkClass}>
        {link.label}
      </Link>
    )
  }
  if ('category' in link) {
    return (
      <Link
        to="/"
        // TODO(home-catalog): the contract still has the old categories; the new slugs land
        // with that slice, which removes this cast. Until then the URL falls back to "all".
        search={{ category: [link.category] } as never}
        hash="catalogo"
        className={linkClass}
      >
        {link.label}
      </Link>
    )
  }
  return <SoonText>{link.label}</SoonText>
}

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-card pb-16 md:pb-0">
      <div className="bg-surface-dark">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between xl:px-0">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-bold tracking-[0.1em] text-foreground">KURIO</p>
            <p className="text-sm text-muted-foreground">
              Feito para colecionadores, criadores e cultura
            </p>
          </div>
          <div className="flex flex-col gap-1 text-sm md:items-end">
            <a href="mailto:contato@email.com" className="text-accent-text hover:underline">
              contato@email.com
            </a>
            <a href="tel:+551140028922" className="text-accent-text hover:underline">
              +55 11 4002 8922
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 xl:px-0">
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="mb-4 text-sm font-bold text-foreground">{column.title}</h2>
            <ul className="flex flex-col gap-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <FooterItem link={link} />
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col gap-8">
          <section aria-labelledby="footer-social">
            <h2 id="footer-social" className="mb-4 text-sm font-bold text-foreground">
              Redes sociais
            </h2>
            <ul className="flex flex-wrap gap-3">
              {SOCIALS.map(({ label, abbr }) => (
                <li key={label}>
                  <span
                    role="img"
                    aria-label={`${label} — ${SOON}`}
                    title={`${label} — ${SOON}`}
                    className="inline-flex size-9 cursor-not-allowed items-center justify-center rounded-full bg-surface-raised text-xs font-bold text-placeholder"
                  >
                    <span aria-hidden="true">{abbr}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="footer-wallets">
            <h2 id="footer-wallets" className="mb-4 text-sm font-bold text-foreground">
              Carteiras compatíveis
            </h2>
            <ul className="flex flex-wrap gap-2">
              {WALLETS.map((wallet) => (
                <li
                  key={wallet}
                  className="rounded-md border border-border-soft px-3 py-1 text-xs text-muted-foreground"
                >
                  {wallet}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto max-w-[1200px] px-6 py-6 text-xs text-placeholder xl:px-0">
          © 2026 Kurio. Propriedade digital para todos.
        </p>
      </div>
    </footer>
  )
}
