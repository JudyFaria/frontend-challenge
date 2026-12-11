# Spec: home-sections

Fatia 4 de 4 da home. Depende de `home-tokens-layout`; o card em destaque depende de `home-catalog` (lateral).

## Objetivo

Implementar as seções da home abaixo e ao lado do catálogo, conforme o PNG:
1. Card "NFT EM DESTAQUE / OFERTA LIMITADA" (abaixo da lateral de filtros)
2. Dois banners: "Lançamentos gênesis de edição limitada" e "Arte digital selecionada e muito mais"
3. "Diário da Cunhagem" (4 artigos)
4. Benefícios ("Segurança da carteira", "Criadores em destaque", "Alertas de lançamentos") e newsletter ("Antecipe-se ao próximo lançamento")

## Regras de negócio

1. **NFT em destaque**:
   - Usa o Destaque de `featuredRank` 4 (os ranks 1–3 estão no hero), lido de `catalogQueries.highlights()`, então recebe `nft.updated` sem código novo.
   - Cabeçalho em `surface-dark` (`#38220F`): título "NFT EM DESTAQUE" em `accent-text` e "OFERTA LIMITADA" abaixo, centralizado; imagem grande ocupando a largura da sidebar (310 px) com raio 24 px.
   - Link para `/nfts/$nftId`, com nome acessível.
   - O selo "OFERTA LIMITADA" é rótulo editorial da seção. Se o NFT estiver esgotado (`available = 0`), troca para "ESGOTADO" (texto, não só cor).
2. **Banners**: copy e imagem estáticas da rota (conteúdo editorial em `public/images/home/`), não dados de domínio. Nos dois, a imagem fica à esquerda e o texto à **direita**, alinhado à direita, em card `surface-card`, com botão "Explorar →" (`primary`). "Explorar →" aplica uma `CatalogQuery` e rola até `#catalogo`:
   - "Lançamentos gênesis" → `/?sort=newest#catalogo`
   - "Arte digital selecionada" → `/?category=digital-art#catalogo`

   São `<Link>` reais, então funcionam com o botão do meio, nova aba e histórico.
3. **Diário da Cunhagem**:
   - Páginas editoriais estão fora do escopo do desafio.
   - Título "Diário da Cunhagem" **centralizado e sem caixa alta**, com subtítulo "Histórias, guias e insights para colecionadores sobre o universo da propriedade digital."
   - A seção mostra 4 cards estáticos (imagem, data, tempo de leitura, título, resumo), com copy fixa em `src/routes/-home/journal-section.tsx`, conforme o design:
     1. 12 de setembro · Leitura de 6 min · "Como funciona a propriedade de NFTs" · "Aprenda a colecionar, negociar e verificar ativos digitais."
     2. 13 de setembro · Leitura de 2 min · "10 artistas digitais para acompanhar" · "Conheça criadores que moldam a cultura digital."
     3. 15 de setembro · Leitura de 3 min · "Raridade, atributos e procedência" · "Entenda raridade, procedência, direitos autorais e utilidade."
     4. 15 de setembro · Leitura de 2 min · "Como proteger sua carteira" · "Proteja sua carteira, seus ativos e sua identidade."
   - "Ler mais →" **não** é link: é texto com `aria-disabled` e a indicação "Em breve", sem aparentar navegação.
   - Datas em pt-BR ("12 de setembro") via `Intl.DateTimeFormat('pt-BR')`, a partir de ISO fixo.
4. **Benefícios**: 3 colunas estáticas com ícone (letra em círculo `primary`: W, C, D, como no PNG), título e texto, separadas por divisórias `primary`; a 4ª coluna é a newsletter. Tudo num card `surface-card` acima do footer. Sem interação.
   - "Segurança da carteira": "Proteja sua carteira e colecione arte digital verificada com confiança."
   - "Criadores em destaque": "Conheça artistas, estúdios e comunidades que moldam a cultura digital na rede."
   - "Alertas de lançamentos": "Receba calendários de cunhagem, novidades, listas de acesso e análises do mercado."
5. **Newsletter**: não há endpoint nem contexto de domínio, e a ação está fora do escopo.
   - Campo com rótulo "E-mail" (visualmente "digite seu e-mail…") e botão "Enviar".
   - Ao enviar, valida o formato do e-mail (Zod). Inválido → erro inline associado ao campo (`aria-describedby`).
   - Válido → mensagem neutra "A inscrição na newsletter ainda não está disponível." via `useAnnounce()` e texto visível. **Nunca** mostra sucesso.
   - Nenhum request é feito.
6. **Animação de entrada**: as seções aparecem com fade/translate curto ao entrar no viewport (`IntersectionObserver` + CSS), só com `prefers-reduced-motion: no-preference`. Sem Three.js nem dependência nova. O conteúdo nunca fica invisível se o JS falhar ou o observer não disparar (estado final por padrão, animação como melhoria progressiva).
7. **Imagens** abaixo da dobra com `loading="lazy"`, `decoding="async"` e dimensões explícitas.

## Casos de borda

- `highlights` com menos de 4 itens (`empty-catalog`): o card em destaque some sem deixar espaço vazio, e a lateral termina nos filtros.
- Erro em `highlights` (`server-errors`): o card em destaque some, mesmo comportamento do `highlights-section` atual.
- `slow-network`: skeleton com shimmer e `aria-busy` no card em destaque, nas mesmas dimensões.
- E-mail com espaços nas pontas: `trim` antes de validar.
- Enviar várias vezes: a mensagem é reanunciada sem duplicar texto em tela.
- Mobile 390 px:
  - os banners empilham;
  - o Diário vira carrossel com scroll-snap horizontal, com rolagem por teclado;
  - benefícios e newsletter empilham;
  - o card em destaque vai para logo depois da grade.

## Critérios de aceite

- [ ] Seções batem com `01-home.png` em 1440 px; mobile sem overflow horizontal em 390/768 (abaixo da dobra é proposta até lermos o frame `14:5226` completo).
- [ ] E2E: o banner "Arte digital selecionada" leva ao catálogo filtrado (URL + resultados); back restaura o estado.
- [ ] E2E: a newsletter com e-mail válido **não** mostra sucesso e não faz nenhum request de rede.
- [ ] E2E: `nft.updated` no Destaque de rank 4 atualiza o card em destaque.
- [ ] Unit (TDD): validação de e-mail da newsletter, se for extraída para função pura.
- [ ] Nenhum dado de domínio fixo em componente; a copy editorial fica isolada em `src/routes/-home/`.
- [ ] Regressão visual da home e Lighthouse (`/` mobile e desktop) dentro das metas: Perf ≥ 90, A11y ≥ 95, BP ≥ 95, SEO ≥ 90.
- [ ] `ARCHITECTURE.md`:
  - desvios registrados (Diário e newsletter não funcionais, card em destaque = rank 4);
  - status da fatia Catálogo/Início atualizado.
- [ ] Checks completos verdes.

## Decisões assumidas (revisar)

- **Diário e newsletter** são estáticos e explicitamente "em breve". A alternativa seria criar um contexto de conteúdo no mock-server, mas isso exigiria novo termo em `DOMINIOS.md` e contrariaria o escopo do desafio.
- **Mobile abaixo da dobra** (banners, Diário, benefícios, footer): proposta nossa, pois o PNG mobile é só o topo da home.
- **Imagens dos banners e do Diário** são assets estáticos. Proposta: reaproveitar as artes placeholder até exportarmos do Figma.
