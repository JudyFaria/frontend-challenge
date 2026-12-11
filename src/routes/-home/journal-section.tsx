import { Reveal } from './reveal'

/** Editorial pages are out of scope: fixed copy, no navigation. */
const ARTICLES = [
  {
    date: '2026-09-12',
    minutes: 6,
    title: 'Como funciona a propriedade de NFTs',
    summary: 'Aprenda a colecionar, negociar e verificar ativos digitais.',
    image: '/images/nfts/nft-03.svg',
  },
  {
    date: '2026-09-13',
    minutes: 2,
    title: '10 artistas digitais para acompanhar',
    summary: 'Conheça criadores que moldam a cultura digital.',
    image: '/images/nfts/nft-07.svg',
  },
  {
    date: '2026-09-15',
    minutes: 3,
    title: 'Raridade, atributos e procedência',
    summary: 'Entenda raridade, procedência, direitos autorais e utilidade.',
    image: '/images/nfts/nft-11.svg',
  },
  {
    date: '2026-09-15',
    minutes: 2,
    title: 'Como proteger sua carteira',
    summary: 'Proteja sua carteira, seus ativos e sua identidade.',
    image: '/images/nfts/nft-14.svg',
  },
] as const

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

export function JournalSection() {
  return (
    <Reveal>
      <section aria-labelledby="journal-title" className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 id="journal-title" className="text-2xl font-bold text-accent-text sm:text-3xl">
            Diário da Cunhagem
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            Histórias, guias e insights para colecionadores sobre o universo da propriedade digital.
          </p>
        </div>

        {/* Mobile: horizontal scroll-snap carousel. A scrollable region must be focusable to scroll by keyboard. */}
        <div
          role="region"
          aria-label="Artigos do Diário da Cunhagem"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className="relative -mx-4 overflow-x-auto px-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:mx-0 md:overflow-visible md:px-0"
        >
          <ul className="flex snap-x snap-mandatory gap-4 md:grid md:grid-cols-4 md:gap-6">
            {ARTICLES.map((article) => (
              <li
                key={article.title}
                className="flex w-64 shrink-0 snap-start flex-col gap-3 rounded-xl bg-gradient-card p-3 shadow-card md:w-auto"
              >
                <img
                  src={article.image}
                  alt=""
                  width={400}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full rounded-image object-cover"
                />
                <div className="flex flex-col gap-2 px-1 pb-1">
                  <p className="text-xs text-muted-foreground">
                    <time dateTime={article.date}>{dateFormat.format(new Date(article.date))}</time>
                    {' · '}Leitura de {article.minutes} min
                  </p>
                  <h3 className="text-base font-bold text-accent-text">{article.title}</h3>
                  <p className="text-sm text-muted-foreground">{article.summary}</p>
                  <span aria-disabled="true" className="text-sm font-bold text-placeholder">
                    Ler mais →<span className="sr-only"> — Em breve</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Reveal>
  )
}
