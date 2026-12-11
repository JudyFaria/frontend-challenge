# Design tokens — Kurio (fonte: Figma, não medido)

Origem: cópia do arquivo `jBr7JtVb9JGGYW3Ls2ukGm` ("Frontend Challenge (Copy)"), página
"Marketplace de NFTs GreenMint". Valores lidos via Figma MCP (`get_design_context`) e **substituem**
as estimativas do `README.md`.

## Cores (variáveis `--color/*`)

| Variável Figma                        | Hex                                                       | Uso                                                   |
| ------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- |
| `color/ink`                           | `#140D0A`                                                 | fundo da página; texto sobre botão primário           |
| `color/surface-card`                  | `#241612`                                                 | cards, sidebar, footer, sheets                        |
| `color/surface-raised`                | `#2F1D15`                                                 | botões circulares, avatar, fim do gradiente dos cards |
| `color/surface-dark`                  | `#38220F`                                                 | faixa do footer, "NFT em destaque"                    |
| `color/border`                        | `#3F2319`                                                 | bordas de inputs e cards                              |
| `color/border-soft`                   | `#55321F`                                                 | divisórias suaves                                     |
| `color/primary`                       | `#D28A4C`                                                 | botões, foco, bordas ativas                           |
| `color/text-accent`                   | `#E89B55`                                                 | preços, link/nav ativo, valores em destaque           |
| `color/foreground` (= `text-primary`) | `#F5F1EB`                                                 | texto principal                                       |
| `color/text-secondary`                | `#CFB28C`                                                 | texto secundário                                      |
| `color/secondary`                     | `#B39463`                                                 | placeholders, metadados                               |
| `color/text-coral`                    | `#F0805F`                                                 | asterisco de campo obrigatório                        |
| `color/success`                       | `#00A66C`                                                 | sucesso                                               |
| `color/amber`                         | `#E3A44E`                                                 | estrelas/avaliação                                    |
| `color/gray-light`                    | `#EDEDED`                                                 | —                                                     |
| marcas                                | Google `#4086F4` `#59C36A` `#FFDA2D` · Facebook `#3B5999` | botões sociais (SVG já traz as cores)                 |

Gradientes: botão primário `100deg, #D28A4C 4% → rgba(210,138,76,.8) 122%`; card de NFT
`139.5deg, #241612 12% → #2F1D15 107%`; chip de filtro mobile `137deg, rgba(210,138,76,.45) 25% → #D28A4C 100%`.
Sombras: `0 6px 20px #0A060473` (cards), `0 0 10px #0A060473` (barra de compra), `0 4px 6px #140D0A26` (botões +/−).

## Tipografia

Família única: **Roboto Mono** (variável `font/family`), pesos 400 / 500 / 700.

| Estilo        | Tam. / line-height                      | Peso                            |
| ------------- | --------------------------------------- | ------------------------------- |
| Display/32    | 32 / auto, tracking 3.2px (logo mobile) | Bold                            |
| Hero desktop  | ~43 / 70                                | Bold                            |
| Title/22      | 22 / 29                                 | Regular (asterisco obrigatório) |
| Title/20      | 20 / 16                                 | Bold                            |
| Body Large/18 | 18 / 16, 25                             | Bold, Medium                    |
| Body Large/16 | 16 / 16, 20, 22, auto                   | Bold, Medium, Regular           |
| Body/15       | 15 / 15, 16, 45, auto                   | Bold, Medium, Regular           |
| Body/14       | 14 / 16, 22, 24                         | Bold, Medium, Regular           |
| Caption/13    | 13 / 16, 22                             | Medium, Regular                 |
| Caption/12    | 12 / 14, 16, 18                         | Bold, Regular                   |
| Tiny/10       | 10 / auto                               | Medium (badge do carrinho)      |

Logo "KURIO" desktop: 14 Bold, tracking 1.4px.

## Raios, espaçamento e layout

- **Desktop** 1440 de largura, padding horizontal 120 → conteúdo de **1200**; header com divisória; sidebar 310, gap 28.
- Inputs desktop: altura 40, largura 417, raio **3**; botões 3–6; botões sociais 5; cards 15; imagens 24.
- **Mobile** 414×896, raio do frame 40, padding lateral 24–28; inputs altura 50 raio **10**;
  botões principais altura 60 raio **40** (pill); cards 14–20; sheets raio superior 31–40.
- Gap típico: 12 (campos mobile), 24 (campos desktop), 40 (nav), 28 (ações do header).

## Frames (node ids)

| Tela                      | Node      | Tela                     | Node      |
| ------------------------- | --------- | ------------------------ | --------- |
| Desktop / Início          | `2:2`     | Mobile / Início          | `14:5226` |
| Desktop / Detalhes do NFT | `10:244`  | Mobile / Detalhes do NFT | `15:5536` |
| Desktop / Carrinho        | `11:1278` | Mobile / Carrinho        | `16:360`  |
| Desktop / Pagamento       | `11:2862` | Mobile / Pagamento       | `16:748`  |
| Desktop / Confirmação     | `11:4385` | Mobile / Login           | `16:1022` |
| Desktop / Login           | `9:115`   | Mobile / Cadastro        | `16:1228` |
| Desktop / Cadastro        | `9:1022`  | Desktop / Perfil         | `9:1238`  |
| Desktop / Carteiras       | `9:1670`  |                          |           |

Lidas por completo: todas, **exceto** Desktop Confirmação, Desktop Cadastro e Desktop Carteiras
(limite de chamadas do plano Starter do Figma MCP). Para essas, use os PNGs de `desktop/`.

## Componentes nomeados no Figma

`Header Row` / `Header With Divider` (logo, nav de 4 itens com um ativo, busca, carrinho com badge,
botão Entrar; divisória só em Início, Perfil e Carteiras — telas de Mercado usam o header sem
divisória), `Social Button` (Google/Facebook, largura total; 80px de inset nos modais), `Mobile Social Block`,
`Password Input`, `Filters`, `Account Sidebar`.
