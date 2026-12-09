# Módulos do Projeto

Cada módulo é de **um(a) aluno(a)**, com pasta própria. A ordem abaixo é de dificuldade crescente nas integrações, não de prioridade.

## Visão geral

| # | Módulo | Responsável | Dificuldade | Depende de | Branch | Status |
|---|---|---|---|---|---|---|
| 1 | Autenticação | @TalkyK (Weverton Nunes) | ⭐⭐⭐ | núcleo | `feature/modulo-1-autenticacao` | ⬜ A fazer |
| 2 | Catálogo | @joel457-debug | ⭐⭐ | núcleo | `feature/modulo-2-catalogo` | ⬜ A fazer |
| 3 | Página do produto | @99pedro19 | ⭐⭐ | 2 (link), 7 (avaliações, leitura) | `feature/modulo-3-produto` | ⬜ A fazer |
| 4 | Carrinho | @WeberMatheus | ⭐⭐⭐ | 1 (login), 3 (botão adicionar) | `feature/modulo-4-carrinho` | ⬜ A fazer |
| 5 | Checkout e pedidos | @eduardafagundes25 | ⭐⭐⭐⭐ | 1, 4 | `feature/modulo-5-pedidos` | ⬜ A fazer |
| 6 | Painel do lojista | @mateussilvafarias67-ui | ⭐⭐⭐⭐ | 1, 5 (pedidos) | `feature/modulo-6-lojista` | ⬜ A fazer |
| 7 | Avaliações e favoritos | @PyroShyv (Wendell Alves Marques) | ⭐⭐ | 1, 3 | `feature/modulo-7-avaliacoes` | ⬜ A fazer |
| 8 | Home e navegação | @viniciusalvez14carvalho-collab (Vinícius Alves) | ⭐⭐ | núcleo | `feature/modulo-8-home` | ⬜ A fazer |

**Legenda de status:** ⬜ A fazer · 🟡 Em andamento · 🔵 Em review · ✅ Mergeado

> 💡 **Dica de distribuição:** alunos mais experientes ficam com 5 e 6; os mais iniciantes, com 2, 3 e 8. Em turma pequena, o módulo 5 pode ser feito em dupla.

## Ordem de merge sugerida
```
Semana/Etapa 1:  8 (header/footer) · 1 (auth) · 2 (catálogo)
Etapa 2:         3 (produto) · 4 (carrinho) · 7 (avaliações)
Etapa 3:         5 (checkout) · 6 (lojista)
Etapa 4:         Integração, correções e demo final
```
Como todos trabalham com mocks e contratos, **todos começam no dia 1**; a ordem só vale para o merge.

---

## Módulo 1 · Autenticação
**Objetivo:** cadastro, login, logout e perfil.
- **Pasta:** `server/modules/auth/` · `public/auth/`
- **Páginas:** `login.html`, `cadastro.html`, `perfil.html`
- **Endpoints:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/me`
- **Pontos de atenção:** `bcryptjs` para hash; JWT com expiração de 7 dias; salvar token em `localStorage` via `auth-state.js`; validar e-mail único.
- **Pronto quando:** RF-01 do PRD passa.
- **Desafio extra:** mostrar/ocultar senha; indicador de força da senha.

## Módulo 2 · Catálogo
**Objetivo:** listar, buscar e filtrar produtos.
- **Pasta:** `server/modules/catalogo/` · `public/catalogo/`
- **Páginas:** `index.html` (catálogo)
- **Endpoints:** `GET /api/products`, `GET /api/categories`
- **Pontos de atenção:** SQL com `LIKE` para busca; filtros combinados; debounce na busca; usar `.product-card` e `.grid-products`.
- **Pronto quando:** RF-02 do PRD passa.
- **Desafio extra:** filtro por faixa de preço; paginação.

## Módulo 3 · Página do produto
**Objetivo:** detalhes completos de um produto.
- **Pasta:** `server/modules/produto/` · `public/produto/`
- **Páginas:** `produto.html?id=<id>`
- **Endpoints:** `GET /api/products/:id`
- **Pontos de atenção:** ler `id` da URL; calcular `avg_rating` e `review_count` com `LEFT JOIN`; botão "Adicionar" chama `POST /api/cart` (mock até o módulo 4 sair).
- **Pronto quando:** RF-03 do PRD passa.
- **Desafio extra:** produtos relacionados da mesma categoria.

## Módulo 4 · Carrinho
**Objetivo:** gerenciar itens antes da compra.
- **Pasta:** `server/modules/carrinho/` · `public/carrinho/`
- **Páginas:** `carrinho.html`
- **Endpoints:** `GET/POST /api/cart`, `PUT/DELETE /api/cart/:productId`
- **Pontos de atenção:** validar estoque no servidor; `INSERT ... ON CONFLICT` para somar quantidade; atualizar o total sem recarregar a página.
- **Pronto quando:** RF-04 do PRD passa.
- **Desafio extra:** guardar carrinho de visitante em `localStorage` e mesclar no login.

## Módulo 5 · Checkout e pedidos
**Objetivo:** transformar o carrinho em pedido.
- **Pasta:** `server/modules/pedidos/` · `public/pedidos/`
- **Páginas:** `checkout.html`, `confirmacao.html`, `meus-pedidos.html`
- **Endpoints:** `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`
- **Pontos de atenção:** usar **transação** (`db.transaction`) para criar pedido, itens, baixar estoque e limpar carrinho; gravar o preço unitário no momento da compra; validar estoque de novo.
- **Pronto quando:** RF-05 do PRD passa.
- **Desafio extra:** cancelar pedido (devolve estoque).

## Módulo 6 · Painel do lojista
**Objetivo:** gestão de produtos e pedidos recebidos.
- **Pasta:** `server/modules/lojista/` · `public/lojista/`
- **Páginas:** `painel.html`, `produto-form.html`, `pedidos.html`
- **Endpoints:** `/api/seller/products` (CRUD), `GET /api/seller/orders`, `PUT /api/seller/orders/:id/status`
- **Pontos de atenção:** `requireRole('lojista')`; checar `seller_id` em toda edição/remoção; imagem por URL (sem upload na v1).
- **Pronto quando:** RF-06 do PRD passa.
- **Desafio extra:** alerta de estoque baixo no painel.

## Módulo 7 · Avaliações e favoritos
**Objetivo:** prova social e lista de desejos.
- **Pasta:** `server/modules/avaliacoes/` · `public/avaliacoes/`
- **Páginas:** `favoritos.html` + componentes `estrelas.js` e `botao-favorito.js` (para o módulo 3 importar)
- **Endpoints:** `GET/POST /api/products/:id/reviews`, `GET /api/favorites`, `POST/DELETE /api/favorites/:productId`
- **Pontos de atenção:** `UNIQUE (product_id, user_id)` impede avaliação duplicada; tratar o erro com mensagem amigável.
- **Pronto quando:** RF-07 do PRD passa.
- **Desafio extra:** ordenar avaliações por mais recentes/melhor nota.

## Módulo 8 · Home e navegação
**Objetivo:** a "cara" da plataforma e a costura entre os módulos.
- **Pasta:** `public/index.html` · `public/componentes/` · `server/modules/home/` (só `/api/featured`)
- **Páginas:** `index.html`, `404.html`
- **Endpoints:** `GET /api/featured`
- **Pontos de atenção:** header muda conforme usuário (visitante, cliente, lojista); menu hambúrguer acessível; contador do carrinho no header; seguir o `DESIGN.md` à risca, pois você é o guardião visual.
- **Pronto quando:** RF-08 do PRD passa.
- **Desafio extra:** modo escuro; barra de busca no header.

---

## Regras de integração
- Quem precisa do componente de outro módulo (ex.: módulo 3 usa `estrelas.js` do 7) combina o **nome do arquivo e a função exportada** nas Issues antes de começar.
- Se o endpoint de outro módulo ainda não existe, use `mock.js` e anote no PR: "usa mock de X".
- Mudou o contrato? **Avise todo mundo** na Issue geral antes do merge.
