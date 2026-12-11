# Design — Kurio (Frontend Challenge)

Extraído de `Frontend Challenge.zip` (export do Figma). **Os valores oficiais (cores, fonte,
raios, espaçamentos) estão em [`TOKENS.md`](./TOKENS.md)**, lidos do Figma via MCP. As tabelas
abaixo foram medidas do PNG antes do acesso e ficam só como referência — em caso de conflito,
vale o `TOKENS.md` (a fonte é **Roboto Mono**, confirmada).

## Telas (cada uma já recortada)

| Arquivo                         | Tela                                                                                         | Tamanho   |
| ------------------------------- | -------------------------------------------------------------------------------------------- | --------- |
| `desktop/01-home.png`           | Home (hero, filtros, grade de NFTs, destaque, blog "Diário da Cunhagem", newsletter, footer) | 1428×3664 |
| `desktop/02-produto.png`        | Detalhe do NFT (galeria, compra, detalhes/avaliações, "Mais desta coleção")                  | 1440×2240 |
| `desktop/03-carrinho.png`       | Carrinho + resumo da carteira + "Colecionadores também viram"                                | 1440×1748 |
| `desktop/04-checkout.png`       | Pagamento (dados do colecionador, carteira e rede, resumo)                                   | 1440×1652 |
| `desktop/05-confirmacao.png`    | Modal de transação confirmada                                                                | 1428×1648 |
| `desktop/06-login-modal.png`    | Modal Entrar                                                                                 | 1428×1980 |
| `desktop/07-cadastro-modal.png` | Modal Criar conta                                                                            | 1440×1980 |
| `desktop/08-perfil.png`         | Meu perfil / Perfil do colecionador                                                          | 1440×1080 |
| `desktop/09-carteiras.png`      | Meu perfil / Carteiras                                                                       | 1440×1080 |
| `mobile/10…15-*.png`            | Home, produto, carrinho, pagamento, login, cadastro                                          | ~412×884  |

`frontend-challenge-full.png` = canvas completo (8000×7453). Ícones SVG em `icons/`.

## Tokens (medidos)

Cores:

| Token         | Hex                   | Uso                                        |
| ------------- | --------------------- | ------------------------------------------ |
| background    | `#140D0A`             | fundo da página (≈53% da área)             |
| surface       | `#241612`             | cards, sidebar, footer, modais             |
| surface-warm  | `#38220F`             | faixa do footer, bloco "NFT em destaque"   |
| border        | `#432C1B` / `#3F2319` | divisórias (header, cards)                 |
| primary       | `#D28A4C`             | botões, link ativo, preços, bordas de foco |
| primary-hover | `#E89B55`             | hover (inferido)                           |
| foreground    | `#F5F1EB`             | texto principal, ícones claros             |
| cream         | `#FDF2DA`             | títulos grandes / fundo das imagens NFT    |
| muted         | `#CFB28C`             | texto secundário, ícones mobile            |
| muted-2       | `#B39463`             | placeholder, ícone de busca                |

Tipografia: **monoespaçada** (aparenta _Roboto Mono_; confirmar no Figma). Títulos em caixa alta
e bold (hero ≈ 48px, line-height ≈ 70px); corpo 14–16px; labels/nav 14–16px.

Layout desktop: largura 1440, conteúdo centralizado de **1200px** (x=108→1308), header com
divisória inferior e item ativo sublinhado em `primary`. Cards de NFT em grade de 3 colunas
(≈258px) ao lado de sidebar de ≈310px (filtros: Coleções, Faixa de preço, Rede). Raios:
imagens ≈ 24px, botões ≈ 4–6px.

## Ícones

`Message`, `X`, `Arrow-Down` (desktop); `Search`, `User`, `Shop` (mobile). SVGs com `fill`
fixo — ao usar no React, trocar por `currentColor`.

## Observações

- Marca/nome no design: **Kurio** (confirmar vs. termos de `docs/DOMINIOS.md` antes de nomear algo).
- Não vieram fontes nem as imagens dos NFTs em separado; as imagens dos macacos só existem
  embutidas nos PNGs (o mock-server deve fornecer as reais).
