# Spec: home-tokens-layout

Fatia 1 de 4 da home (Figma "Início"). Ordem: **tokens-layout** → hero → catalog → sections.

Fonte da verdade dos valores: `docs/design/TOKENS.md` (lido do Figma). Referências: `docs/design/desktop/01-home.png` (1440 px) e `docs/design/mobile/10-home.png` (390 px).

## Objetivo

Trocar os tokens provisórios e o layout global (header, footer e navegação mobile) pela identidade **Kurio**: fundo marrom-escuro, destaque laranja, tipografia monoespaçada e copy em pt-BR. As outras fatias herdam isso.

## Regras

1. **Tokens** só em `src/app/styles/globals.css`, com os valores de `TOKENS.md` (cores, gradientes, sombra de card, raios). Componentes usam tokens, sem hex solto. A única exceção é o `theme-color` do `index.html`, que não aceita variável CSS.
2. **Fonte**: pilha monoespaçada do sistema (`ui-monospace, 'Roboto Mono', Menlo, Consolas, monospace`), sem arquivo nem dependência. Mantém o caráter monoespaçado do design; é desvio do Figma (Roboto Mono) registrado no `ARCHITECTURE.md`. Os pacotes `@fontsource` antigos já não são usados e saem na próxima mudança de dependências.
3. **Idioma**: `lang="pt-BR"` e copy do layout em pt-BR. Identificadores e código continuam em inglês.
4. **Header** (`site-header.tsx`):
   - Logo "KURIO" → `/`.
   - Nav `aria-label="Principal"`: "Início" → `/`, "Mercado" → `/#catalogo`. "Criadores" e "Aprenda" não têm rota: texto com `aria-disabled="true"` e "Em breve" para leitor de tela.
   - Ações: busca (→ `/#catalogo`), carrinho (→ `/cart`, sem badge) e "Entrar" (→ `/login`; com sessão, mostra o nome e vai para `/profile`).
   - Divisória inferior só em Início, Perfil e Carteiras.
   - `RealtimeIndicator` continua (`role="status"`, `data-testid="realtime-status"`), com copy pt-BR e largura reservada.
5. **Footer** (`site-footer.tsx`), estático:
   - Faixa `surface-dark` com "KURIO", slogan, e-mail e telefone.
   - Colunas "Meu perfil", "Central de ajuda" e "Coleções", redes sociais e "Carteiras compatíveis".
   - Só "Meu perfil" (→ `/profile`) e as Coleções (→ `/?category=<cat>#catalogo`) são links. O resto é texto com "Em breve". Redes sociais ficam desabilitadas.
   - Linha final: "© 2026 Kurio. Propriedade digital para todos."
6. **Mobile (< 768 px)**: a nav do header some e entra uma **tab bar fixa** com Início (`/`), Carrinho (`/cart`) e Perfil (`/profile`, ou `/login` sem sessão). Item atual com `aria-current="page"`. Favoritos e scan do Figma não existem no domínio e ficam de fora.
7. **Animação**: só transições CSS de hover/foco ≤ 200 ms. `prefers-reduced-motion` já é respeitado no `globals.css`.

## Critérios de aceite

- [ ] Valores de `globals.css` batem com `TOKENS.md`; `placeholder` sobre `card` com contraste ≥ 4.5:1 (se não passar, ajustar só o uso, não o token).
- [ ] `lang="pt-BR"`; pilha monoespaçada do sistema aplicada; Space Mono e Work Sans não são mais usadas.
- [ ] Header e footer parecidos com o PNG em 1440 px e sem overflow horizontal em 390 e 768 px (conferência visual, sem teste de screenshot novo nesta fatia).
- [ ] Unit (TDD) para a lógica pura de navegação (`navigation.ts`).
- [ ] E2E `e2e/specs/00-layout.spec.ts`: nav com itens "Em breve", "Entrar" leva a `/login`, footer sem link falso, tab bar mobile por teclado com `aria-current`.
- [ ] `ARCHITECTURE.md › Desvios do Figma` atualizado: pt-BR, fonte do sistema no lugar da Roboto Mono, `RealtimeIndicator`, badge do carrinho oculto, tab bar sem Favoritos/scan, itens "Em breve".
- [ ] `pnpm typecheck && pnpm lint && pnpm test:unit && pnpm test:e2e` verdes.

## Fora desta fatia

Lighthouse e regressão visual (viram a auditoria final do desafio), remoção dos pacotes `@fontsource`, e qualquer conteúdo abaixo do header na home (fatias hero, catalog e sections).
