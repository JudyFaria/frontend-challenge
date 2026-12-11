# Spec: home-tokens-layout

Fatia 1 de 4 da home (Figma "Início"). Ordem: **tokens-layout** → hero → catalog → sections.

Referências (fonte da verdade: `docs/design/TOKENS.md`, lido do Figma; não use valores amostrados de PNG):
- Desktop: `docs/design/desktop/01-home.png` (1440 px, Figma `2:2`).
- Mobile: `docs/design/mobile/10-home.png` (Figma `14:5226`). O PNG é um recorte do topo; a parte abaixo da dobra no mobile ainda é proposta nossa (ver "Decisões assumidas").

## Objetivo

Trocar os tokens provisórios e o layout global (header e footer) pela identidade **Kurio** do design: paleta marrom-escura com destaque laranja, tipografia monoespaçada (Roboto Mono) e copy em pt-BR. As outras fatias da home e as demais telas herdam esse layout.

## Regras de negócio

1. **Tokens** ficam só em `src/app/styles/globals.css`, sem cores soltas em componentes. Valores oficiais (`docs/design/TOKENS.md`):
   - Cores:
     - `--background` = `#140D0A` (`color/ink`; também o texto sobre botão primário)
     - `--card` = `#241612` (`surface-card`: cards, sidebar, footer, sheets)
     - `--surface-raised` = `#2F1D15` (botões circulares, avatar, fim do gradiente dos cards)
     - `--surface-dark` = `#38220F` (faixa do footer, "NFT em destaque")
     - `--border` = `#3F2319`; `--border-soft` = `#55321F`
     - `--primary` = `#D28A4C` (botões, foco, bordas ativas)
     - `--accent-text` = `#E89B55` (preços, nav/link ativo, valores em destaque)
     - `--foreground` = `#F5F1EB`
     - `--muted-foreground` = `#CFB28C` (texto secundário)
     - `--placeholder` = `#B39463` (placeholders e metadados)
     - `--success` = `#00A66C`, `--amber` = `#E3A44E`, `--coral` = `#F0805F` (asterisco de obrigatório)
   - Gradientes e sombras também viram tokens: botão primário `100deg, #D28A4C 4% → rgba(210,138,76,.8) 122%`; card de NFT `139.5deg, #241612 12% → #2F1D15 107%`; sombra de card `0 6px 20px #0A060473`.
   - Contraste mínimo AA (4.5:1 para texto normal) entre `foreground`/`muted-foreground`/`placeholder` e `background`/`card`. Verificar, principalmente `placeholder` sobre `card`.
   - Tipografia: **Roboto Mono** (400/500/700), família única, self-hosted (`.woff2` em `public/fonts` ou equivalente, sem dependência nova; pacote npm só com aprovação). Títulos em caixa alta e bold; logo "KURIO" 14 bold com tracking 1.4 px. A Space Mono sai do bundle.
   - Raios: cards 15 px, imagens 24 px, inputs 3 px (desktop) e 10 px (mobile), botões 3–6 px; botão principal mobile em pill (altura 60, raio 40).
   - Layout desktop: 1440 px com padding horizontal de 120 → conteúdo de **1200 px**; sidebar do catálogo de 310 px com gap de 28 px. Gaps típicos: 40 (nav), 28 (ações do header).
2. **Idioma**: `lang="pt-BR"` e toda a copy em pt-BR. Identificadores e código continuam em inglês.
3. **Header** (`src/routes/-layout/site-header.tsx`):
   - Logo em texto "KURIO" → `/`.
   - Divisória inferior do header só em Início, Perfil e Carteiras; as telas de Mercado (detalhe, carrinho, pagamento) usam o header sem divisória.
   - Nav `aria-label="Principal"`:
     - "Início" → `/`, ativo com sublinhado `primary` e texto `accent-text`.
     - "Mercado" → `/#catalogo`.
     - "Criadores" e "Aprenda": sem rota no escopo. Ficam como itens não navegáveis com `aria-disabled="true"` e um texto "Em breve" acessível (tooltip ou `sr-only`). Nunca aparentam funcionar.
   - Ações:
     - Busca (ícone): leva ao campo de busca do catálogo (`/#catalogo`) e dá foco a ele.
     - Carrinho (ícone): → `/cart`. O design mostra um badge laranja com a quantidade; ele só aparece quando o contexto `cart` expuser a contagem (hoje oculto; desvio registrado).
     - "Entrar" (botão primário com ícone de entrada): → `/login`. Com sessão ativa, mostra o nome do Colecionador (`SessionUser`).
   - `RealtimeIndicator` continua presente (`role="status"`, `data-testid="realtime-status"`), discreto e com copy pt-BR: "Offline", "Conectando…", "Ao vivo", "Reconectando…".
4. **Footer** (`src/routes/-layout/site-footer.tsx`):
   - Bloco de benefícios + newsletter: fica na fatia `home-sections`, porque é exclusivo da home.
   - Faixa institucional (fundo `surface-dark`): "KURIO", "Feito para colecionadores, criadores e cultura", `contato@email.com` (`mailto:`) e `+55 11 4002 8922` (`tel:`).
   - Colunas de links, como no design:
     - "Meu perfil": Meu perfil, Minha coleção, Atividade, Estúdio do criador, Lista de interesse.
     - "Central de ajuda": Central de ajuda, Como comprar NFTs, Carteira e segurança, Política do mercado, Denunciar item.
     - "Coleções": Arte digital, Fotografia, Música, Arte 3D, Utilidade.
     - "Redes sociais" (e, abaixo, "Carteiras compatíveis").
     - Destinos com rota existente viram link: "Meu perfil" → `/profile`; "Coleções › <categoria>" → `/?category=<cat>#catalogo`.
     - Destinos fora do escopo (Minha coleção, Atividade, Central de ajuda, Estúdio do criador…) viram texto não clicável com indicação "Em breve".
   - Redes sociais: 5 ícones (Facebook, Instagram, X/Twitter, LinkedIn, YouTube) com nome acessível. Sem URL real, ficam desabilitados e mostram "Em breve".
   - Carteiras compatíveis: selos estáticos (MetaMask, WalletConnect, Coinbase).
   - Linha final: "© 2026 Kurio. Propriedade digital para todos."
5. **Animações**: só CSS, sem Three.js nem dependência nova. Transições de hover/foco ≤ 200 ms. Tudo respeita `prefers-reduced-motion` (já há suporte no `globals.css`).
6. **Responsivo** (390/768/1440):
   - Mobile segue o frame `14:5226`, sem hambúrguer: no topo, campo "Explorar coleções" com botão de filtros ao lado (a lógica é da fatia `home-catalog`) e, embaixo, **tab bar fixa** (Início, Favoritos, ação central, Carrinho, Perfil).
     - Só entram na tab bar destinos com rota: Início → `/`, Carrinho → `/cart`, Perfil → `/profile` (ou `/login` sem sessão).
     - Favoritos e a ação central de scan não existem no domínio: ficam fora, ou desabilitados com "Em breve" (decisão pendente, ver abaixo). Ícones em `docs/design/icons/mobile/` (`currentColor`).
     - "Mercado", "Criadores" e "Aprenda" não aparecem no mobile; o acesso ao catálogo é a própria home.
   - O footer empilha as colunas (proposta; o recorte do PNG mobile não o mostra).

## Casos de borda

- Sessão expirada no meio da navegação: o header volta a mostrar "Entrar" sem recarregar a página.
- Realtime caindo: o indicador muda de estado sem deslocar o layout (largura reservada).
- Teclado: a ordem de foco é skip link → logo → nav → busca → carrinho → Entrar. Os itens "Em breve" recebem foco e anunciam o motivo.
- Viewport cruzando 768 px: a tab bar mobile some e a nav do header volta, sem estado preso.
- Textos longos (nome do Colecionador) truncam com `title`/`aria-label` completos.

## Critérios de aceite

- [ ] Nenhum hex fora de `globals.css`, e os valores batem com `docs/design/TOKENS.md`. `ARCHITECTURE.md › Desvios do Figma` atualizado: idioma pt-BR, `RealtimeIndicator` fora do design, badge do carrinho oculto, itens da tab bar sem domínio.
- [ ] `lang="pt-BR"` e copy do layout em pt-BR; fonte Roboto Mono carregada (sem Space Mono/Work Sans no bundle).
- [ ] Header e footer batem com o PNG em 1440 px (regressão visual revisada antes/depois).
- [ ] Tab bar mobile acessível em 390 px (Playwright mobile: navegar por teclado, item atual com `aria-current`).
- [ ] Nenhum link ou ação fora do escopo aparenta sucesso.
- [ ] Lighthouse A11y ≥ 95 em `/` (mobile e desktop).
- [ ] `pnpm typecheck && pnpm lint && pnpm test:unit && pnpm test:e2e` verdes. Os seletores E2E que mudarem de copy (ex.: "Sign in" → "Entrar") são atualizados por mudança de requisito, não para forçar o teste a passar.

## Decisões assumidas (revisar)

- **Tokens oficiais** do `TOKENS.md` (já lidos do Figma).
- **Fonte única Roboto Mono**, self-host manual do `.woff2` (sem dependência nova). Space Mono e Work Sans saem do bundle. Se preferir `@fontsource/roboto-mono`, precisa de aprovação.
- **Mobile**: topo e tab bar seguem o frame `14:5226`; footer e seções abaixo da dobra são proposta nossa até lermos o frame completo.
- **Favoritos e ação central (scan) da tab bar**: não existem no domínio. Proposta: omitir; se mantidos, ficam desabilitados com "Em breve". **Revisar.**
- **"Mercado" = âncora do catálogo** na home, sem rota nova.
