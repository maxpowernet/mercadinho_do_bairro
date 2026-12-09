# Issues do GitHub (prontas para colar)

Cada bloco abaixo é uma Issue. Em **New issue**, copie o **título**, adicione o **label** e cole o conteúdo do bloco no corpo.

> Prefere automatizar? Rode `bash scripts/create-issues.sh` (veja `docs/INSTRUTOR.md`).

---

## Issue 0

**Título:** `[Geral] Regras, contratos e avisos da turma`  
**Label:** `geral`

````markdown
**Fixe esta Issue.** Aqui a turma combina tudo que afeta mais de um módulo.

## Leia antes de começar
- [ ] `PRD.md`: o que estamos construindo
- [ ] `MODULES.md`: o meu módulo
- [ ] `ARCHITECTURE.md`: pastas, banco, contrato de API e formatos de dados
- [ ] `DESIGN.md`: identidade visual
- [ ] `CONTRIBUTING.md`: Git, branches e Pull Requests

## Rodando o projeto
```bash
git clone <url-do-repositorio>
cd mercadinho-do-bairro
cp .env.example .env
npm install
npm run seed
npm run dev     # http://localhost:3000  (veja o exemplo em /exemplo/)
```
Logins de teste (senha `123456`): `logista@exemplo.com` (lojista) · `cliente@exemplo.com` (cliente)

## Regras de ouro
1. Edite **só a pasta do seu módulo**.
2. Arquivos do núcleo (🔒) só o instrutor altera: abra uma Issue.
3. Respeite o contrato de API e os formatos de dados.
4. Dinheiro sempre em **centavos**.
5. Nunca faça push direto na `main`, nunca use `git push --force`.
6. Travou por mais de 20 minutos? Peça ajuda aqui.

## Combinados entre módulos
Use os comentários desta Issue para combinar o que um módulo oferece a outro. Registre cada combinado em uma linha:

| Quem oferece | Quem usa | O que | Arquivo / função | Status |
|---|---|---|---|---|
| Módulo 7 | Módulo 3 | Estrelas, botão favoritar e formulário de avaliação | `public/avaliacoes/estrelas.js` (`starsHTML`), `botao-favorito.js` (`mountFavoriteButton`), `form-avaliacao.js` (`mountReviewForm`) | ⬜ |
| Módulo 3 | Módulo 4 | Botão "Adicionar" chama `POST /api/cart` e dispara `cart:updated` | `public/produto/produto.html` | ⬜ |
| Módulo 4 | Módulo 5 | `GET /api/cart` alimenta o resumo do checkout | formato de item do carrinho | ⬜ |
| Módulo 8 | Todos | Header com contador do carrinho (evento `cart:updated`) | `public/componentes/header.js` | ✅ versão inicial |

## Se o contrato precisar mudar
Comente aqui **antes** de mudar, marque os módulos afetados e espere o ok do instrutor.
````

---

## Issue 1

**Título:** `[Módulo 1] Autenticação`  
**Label:** `modulo-1`

````markdown
**Responsável:** @TalkyK  
**Branch:** `feature/modulo-1-autenticacao`  
**Dificuldade:** ⭐⭐⭐  
**Depende de:** Núcleo (nenhuma)

## Objetivo
Permitir que visitantes criem conta, entrem, saiam e editem o perfil. Todos os outros módulos dependem do seu login.

## Onde você trabalha
- Backend: `server/modules/auth/routes.js`
- Frontend: `public/auth/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `login.html`: E-mail e senha. Mostra erro da API. Após entrar: lojista vai para `/lojista/painel.html`, cliente para `/catalogo/`.
- [ ] `cadastro.html`: Nome, e-mail, senha (mín. 6 caracteres) e tipo de conta (`cliente` ou `lojista`).
- [ ] `perfil.html`: Mostra os dados do usuário, permite editar o nome e sair.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | — | Cria a conta. Body: `name, email, password, role`. Retorna **201** com `{ data: { token, user } }` |
| POST | `/api/auth/login` | — | Body: `email, password`. Retorna `{ data: { token, user } }` |
| GET | `/api/auth/me` | ✔ | Retorna o usuário logado |
| PUT | `/api/auth/me` | ✔ | Atualiza o nome. Retorna o usuário atualizado |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Senha guardada com hash (`bcryptjs`); `password_hash` nunca aparece em nenhuma resposta
- [ ] E-mail repetido retorna **409** com a mensagem "E-mail já cadastrado."
- [ ] Login com dados errados retorna **401** com mensagem amigável
- [ ] Rotas protegidas retornam **401** sem token
- [ ] Após o login, o token e o usuário ficam salvos (`setSession` de `/js/auth-state.js`) e o header muda sozinho
- [ ] Lojista e cliente veem menus diferentes no header
- [ ] Formulários com `label`, validação no servidor e mensagens de erro visíveis

## Dicas técnicas
- Use `signToken(user)` de `server/middleware/auth.js`: ele já gera o JWT de 7 dias.
- `bcrypt.hashSync(senha, 10)` para criar e `bcrypt.compareSync(senha, hash)` para conferir.
- Valide `role` (só `cliente` ou `lojista`) e o formato do e-mail **no servidor**.
- Use `api.post(...)` de `/js/api.js` e `setSession(token, user)` de `/js/auth-state.js`.
- Outros módulos redirecionam para `/auth/login.html?next=<página>`. Se puder, volte para `next` após o login.

## Mocks e integração
Você não depende de ninguém. Os módulos 4, 5, 6 e 7 dependem de você: **entregue o login funcionando primeiro** (use o usuário `cliente@exemplo.com` / `123456` do seed para testar rotas protegidas enquanto isso).

## Desafio extra (opcional)
- [ ] Botão de mostrar/ocultar senha e indicador de força da senha.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-01) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---

## Issue 2

**Título:** `[Módulo 2] Catálogo`  
**Label:** `modulo-2`

````markdown
**Responsável:** @joel457-debug  
**Branch:** `feature/modulo-2-catalogo`  
**Dificuldade:** ⭐⭐  
**Depende de:** Núcleo (nenhuma)

## Objetivo
Listar os produtos da plataforma com busca, filtro por categoria e ordenação. É a principal porta de entrada de quem compra.

## Onde você trabalha
- Backend: `server/modules/catalogo/routes.js`
- Frontend: `public/catalogo/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `index.html`: Campo de busca, filtro de categoria, ordenação e grade de produtos (`.grid .grid-products` + `productCardHTML`).

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/products?q=&category=&sort=` | — | Lista com filtros combináveis. `sort`: `price_asc`, `price_desc`, `recent` (padrão). Retorna o **formato de produto (lista)** |
| GET | `/api/categories` | — | Retorna `CATEGORIES` de `server/db.js` |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Busca por nome (e descrição) com `LIKE`, sem diferenciar maiúsculas de minúsculas
- [ ] Busca, categoria e ordenação funcionam **juntas**
- [ ] Produtos esgotados aparecem com o selo "Esgotado" (o `productCardHTML` já faz isso)
- [ ] Estados de carregando, vazio ("Nenhum produto encontrado") e erro
- [ ] Os filtros ficam na URL (`?q=pão&category=padaria`), então o link pode ser compartilhado
- [ ] Funciona em 360 px: 2 colunas no mobile, 4 no desktop

## Dicas técnicas
- Monte o SQL com parâmetros (`?`), **nunca** concatenando texto do usuário.
- Faça a busca com *debounce* de ~300 ms para não chamar a API a cada tecla.
- Use `getParam` de `/js/ui.js` para ler a URL e `history.replaceState` para atualizá-la.
- O JOIN com `users` traz `seller_name` (veja o exemplo em `server/modules/exemplo/routes.js`).

## Mocks e integração
Sem dependências. O seed já tem 14 produtos em 6 categorias.

## Desafio extra (opcional)
- [ ] Filtro por faixa de preço e paginação.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-02) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---

## Issue 3

**Título:** `[Módulo 3] Página do produto`  
**Label:** `modulo-3`

````markdown
**Responsável:** @99pedro19  
**Branch:** `feature/modulo-3-produto`  
**Dificuldade:** ⭐⭐  
**Depende de:** 2 (link do card) · 7 (avaliações, só leitura) · 4 (botão adicionar)

## Objetivo
Mostrar todos os detalhes de um produto e permitir adicioná-lo ao carrinho.

## Onde você trabalha
- Backend: `server/modules/produto/routes.js`
- Frontend: `public/produto/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `produto.html`: Lida por `?id=<id>`. Foto, nome, loja, categoria, preço, descrição, estoque, seletor de quantidade, botão "Adicionar ao carrinho", nota média e lista de avaliações.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/products/:id` | — | Retorna o **formato de produto (detalhe)**, com `avg_rating` (1 casa decimal ou `null`) e `review_count`. **404** se não existir |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Produto inexistente mostra uma página 404 amigável (não uma tela quebrada)
- [ ] Produto sem estoque: botão desabilitado e selo "Esgotado"
- [ ] A quantidade escolhida nunca passa do estoque
- [ ] Visitante que clica em "Adicionar" é levado para `/auth/login.html?next=...`
- [ ] Após adicionar: mostra `toast` de sucesso e dispara `window.dispatchEvent(new Event("cart:updated"))` para o header atualizar o contador
- [ ] Exibe a nota média e as avaliações (somente leitura)
- [ ] Estados de carregando e erro

## Dicas técnicas
- Use `LEFT JOIN reviews` + `AVG(rating)` e `COUNT(r.id)` agrupando por produto.
- Para adicionar ao carrinho: `api.post("/cart", { product_id, quantity })` (Módulo 4).
- As avaliações vêm de `GET /api/products/:id/reviews` (Módulo 7). Se ainda não existir, esconda a seção.
- Combine com o Módulo 7 para importar `starsHTML` e `mountFavoriteButton` dos arquivos deles.

## Mocks e integração
Enquanto o Módulo 4 não existe, crie `public/produto/mock.js` simulando o `POST /cart` e avise no PR: "usa mock de carrinho". Troque pelo `api.js` na integração.

## Desafio extra (opcional)
- [ ] Seção "Mais produtos desta categoria".

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-03) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---

## Issue 4

**Título:** `[Módulo 4] Carrinho`  
**Label:** `modulo-4`

````markdown
**Responsável:** @WeberMatheus  
**Branch:** `feature/modulo-4-carrinho`  
**Dificuldade:** ⭐⭐⭐  
**Depende de:** 1 (login) · 3 (botão adicionar)

## Objetivo
Gerenciar os itens que o cliente quer comprar antes de finalizar o pedido.

## Onde você trabalha
- Backend: `server/modules/carrinho/routes.js`
- Frontend: `public/carrinho/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `carrinho.html`: Lista de itens com foto, nome, preço, quantidade (+/−), remover, subtotal por item e total geral. Botão "Finalizar pedido" leva a `/pedidos/checkout.html`.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/cart` | ✔ | Itens do carrinho no **formato de item do carrinho** |
| POST | `/api/cart` | ✔ | Body: `product_id, quantity`. Se o produto já está no carrinho, **soma** a quantidade |
| PUT | `/api/cart/:productId` | ✔ | Body: `quantity`. Define a nova quantidade |
| DELETE | `/api/cart/:productId` | ✔ | Remove o item |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] A quantidade **nunca** passa do estoque (validar no servidor; erro **400** "Estoque insuficiente.")
- [ ] Produto inexistente retorna **404**
- [ ] O total geral sempre está correto, em centavos no cálculo e `formatPrice` só na tela
- [ ] O carrinho persiste ao recarregar (ele fica no banco, por usuário)
- [ ] Cada alteração dispara `cart:updated` para o contador do header
- [ ] Estado vazio com chamada para ação ("Seu carrinho está vazio" + botão "Ver produtos")
- [ ] Visitante sem login é redirecionado para o login

## Dicas técnicas
- `INSERT ... ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = quantity + excluded.quantity`.
- Use `req.user.id` (de `requireAuth`) em todas as consultas: o usuário só vê o próprio carrinho.
- Atualize a tela sem recarregar a página depois de cada ação.
- O header já soma `quantity` dos itens retornados por `GET /cart`: mantenha esse campo.

## Mocks e integração
Até o login (Módulo 1) ficar pronto, teste com um token gerado do usuário do seed. Até o Módulo 3 existir, adicione itens pelo `curl` ou por um botão temporário.

## Desafio extra (opcional)
- [ ] Guardar o carrinho do visitante no `localStorage` e mesclar ao fazer login.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-04) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---

## Issue 5

**Título:** `[Módulo 5] Checkout e pedidos`  
**Label:** `modulo-5`

````markdown
**Responsável:** @eduardafagundes25  
**Branch:** `feature/modulo-5-pedidos`  
**Dificuldade:** ⭐⭐⭐⭐  
**Depende de:** 1 (login) · 4 (carrinho)

## Objetivo
Transformar o carrinho em um pedido, de forma segura, e mostrar o histórico ao cliente.

## Onde você trabalha
- Backend: `server/modules/pedidos/routes.js`
- Frontend: `public/pedidos/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `checkout.html`: Resumo do carrinho, endereço e forma de pagamento (`pix`, `cartao` ou `dinheiro`, **simulado**).
- [ ] `confirmacao.html`: Lida por `?id=<pedido>`. Mostra o número do pedido, itens, total e status.
- [ ] `meus-pedidos.html`: Histórico do cliente, do mais recente para o mais antigo, com selo de status.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/api/orders` | ✔ | Body: `address, payment_method`. Cria o pedido a partir do carrinho. **201** com o pedido |
| GET | `/api/orders` | ✔ | Pedidos do cliente logado, com os itens |
| GET | `/api/orders/:id` | ✔ | Detalhe de um pedido. **404** se não for do usuário |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Pedido só é criado com usuário logado e carrinho **não vazio**
- [ ] Tudo acontece em uma **transação** (`db.transaction`): pedido, itens, baixa de estoque e limpeza do carrinho. Se algo falhar, nada é gravado
- [ ] O estoque é validado de novo na hora de criar o pedido
- [ ] `unit_price_cents` guarda o preço **no momento da compra** e `seller_id` vem do produto
- [ ] Endereço (mín. 8 caracteres) e forma de pagamento são validados no servidor
- [ ] Um cliente nunca consegue ver o pedido de outro
- [ ] Após o sucesso o carrinho fica vazio (dispare `cart:updated`) e o cliente vai para a confirmação

## Dicas técnicas
- Leia o cálculo do total **no servidor**; nunca confie em valores vindos do navegador.
- `const criar = db.transaction(() => { ... }); criar();` — lance um erro dentro para desfazer tudo.
- Use `.get()` para uma linha e `.all()` para várias no `better-sqlite3`.
- O status inicial é `recebido`; o lojista (Módulo 6) o atualiza depois.

## Mocks e integração
Precisa do carrinho (Módulo 4). Enquanto ele não estiver mergeado, insira linhas direto em `cart_items` com um script ou `sqlite3` para testar.

## Desafio extra (opcional)
- [ ] Cancelar pedido (só enquanto `recebido`), devolvendo o estoque.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-05) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---

## Issue 6

**Título:** `[Módulo 6] Painel do lojista`  
**Label:** `modulo-6`

````markdown
**Responsável:** @mateussilvafarias67-ui  
**Branch:** `feature/modulo-6-lojista`  
**Dificuldade:** ⭐⭐⭐⭐  
**Depende de:** 1 (login) · 5 (pedidos)

## Objetivo
Dar ao comerciante (a Dona Rita) as ferramentas para gerir seus produtos, seu estoque e os pedidos recebidos.

## Onde você trabalha
- Backend: `server/modules/lojista/routes.js`
- Frontend: `public/lojista/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `painel.html`: Tabela/lista dos produtos do lojista com editar, excluir e aviso de estoque baixo.
- [ ] `produto-form.html`: Formulário de criar e editar produto (`?id=` para editar). Nome, descrição, preço em **reais**, estoque, categoria e URL da imagem.
- [ ] `pedidos.html`: Pedidos que contêm itens do lojista, com seletor de status.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/seller/products` | 🏪 | Produtos do lojista logado |
| POST | `/api/seller/products` | 🏪 | Cria produto (**201**) |
| PUT | `/api/seller/products/:id` | 🏪 | Edita. Só os próprios produtos |
| DELETE | `/api/seller/products/:id` | 🏪 | Remove. Só os próprios produtos |
| GET | `/api/seller/orders` | 🏪 | Pedidos com itens do lojista (só os itens dele) |
| PUT | `/api/seller/orders/:id/status` | 🏪 | Body: `status` (`recebido`, `preparando`, `pronto`, `entregue`, `cancelado`) |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Todas as rotas usam `...requireRole("lojista")`; cliente recebe **403**
- [ ] Lojista só edita/exclui os **próprios** produtos (confira `seller_id`; use 404 para os dos outros)
- [ ] Validação no servidor: nome obrigatório, preço > 0, estoque ≥ 0, categoria dentro de `CATEGORIES`
- [ ] O formulário recebe o preço em **reais** e envia **centavos** (`Math.round(valor * 100)`)
- [ ] Lojista só altera o status de pedidos que contêm itens dele
- [ ] Estados de carregando, vazio ("Você ainda não tem produtos") e erro
- [ ] Páginas redirecionam quem não é lojista

## Dicas técnicas
- Excluir um produto que já foi vendido pode quebrar pedidos antigos. Decida: bloquear a exclusão ou zerar o estoque.
- Para os pedidos: `SELECT DISTINCT o.* FROM orders o JOIN order_items oi ON oi.order_id = o.id WHERE oi.seller_id = ?`.
- Imagem por URL na v1 (sem upload). Mostre uma prévia da imagem no formulário.
- Reaproveite `.field`, `.input`, `.btn` e `.badge` do design system.

## Mocks e integração
Os produtos você tira do seed (`logista@exemplo.com` / `123456` é lojista). Os pedidos dependem do Módulo 5: o seed já traz **1 pedido de exemplo**, então dá para começar.

## Desafio extra (opcional)
- [ ] Alerta de estoque baixo no painel e resumo de vendas do dia.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-06) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---

## Issue 7

**Título:** `[Módulo 7] Avaliações e favoritos`  
**Label:** `modulo-7`

````markdown
**Responsável:** @PyroShyv  
**Branch:** `feature/modulo-7-avaliacoes`  
**Dificuldade:** ⭐⭐  
**Depende de:** 1 (login) · 3 (onde os componentes serão usados)

## Objetivo
Dar prova social aos produtos (notas e comentários) e permitir que o cliente guarde seus favoritos.

## Onde você trabalha
- Backend: `server/modules/avaliacoes/routes.js`
- Frontend: `public/avaliacoes/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `favoritos.html`: Grade com os produtos favoritados (`productCardHTML`), estado vazio com incentivo.
- [ ] `estrelas.js`: Componente: `export function starsHTML(rating)` desenha as estrelas (cor `--color-star`).
- [ ] `botao-favorito.js`: Componente: `export function mountFavoriteButton(container, productId)`.
- [ ] `form-avaliacao.js`: Componente: `export function mountReviewForm(container, productId)`.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/products/:id/reviews` | — | Lista avaliações (mais recentes primeiro) no **formato de avaliação** |
| POST | `/api/products/:id/reviews` | ✔ | Body: `rating` (1–5), `comment`. **201** |
| GET | `/api/favorites` | ✔ | Produtos favoritos no **formato de produto (lista)** |
| POST | `/api/favorites/:productId` | ✔ | Favorita (idempotente) |
| DELETE | `/api/favorites/:productId` | ✔ | Desfavorita |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Só avalia quem está logado e **uma vez por produto** (409 "Você já avaliou este produto.")
- [ ] `rating` validado entre 1 e 5 no servidor
- [ ] A nota média recalcula (ela é calculada a partir de `reviews`, no Módulo 3)
- [ ] Favoritar/desfavoritar atualiza o botão na hora, sem recarregar
- [ ] Estrelas acessíveis (texto alternativo, ex.: "4 de 5 estrelas")
- [ ] Os 3 componentes são importáveis pelo Módulo 3 (**combine os nomes na Issue geral**)

## Dicas técnicas
- A restrição `UNIQUE (product_id, user_id)` do banco lança erro: capture e devolva 409 em vez de 500.
- `INSERT OR IGNORE` deixa o favoritar idempotente.
- Produza os componentes cedo: o Módulo 3 precisa deles. Publique um PR pequeno só com eles.
- Retorne `user_name` no formato de avaliação (JOIN com `users`).

## Mocks e integração
O seed já tem 6 avaliações e 3 favoritos para testar a leitura desde o primeiro dia.

## Desafio extra (opcional)
- [ ] Ordenar avaliações por mais recentes / melhor nota.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-07) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---

## Issue 8

**Título:** `[Módulo 8] Home e navegação`  
**Label:** `modulo-8`

````markdown
**Responsável:** @viniciusalvez14carvalho-collab  
**Branch:** `feature/modulo-8-home`  
**Dificuldade:** ⭐⭐  
**Depende de:** Núcleo (nenhuma)

## Objetivo
Dar a cara da plataforma e costurar os módulos: landing page, header, footer, menu responsivo e página 404. Você é o(a) **guardião(ã) visual** do projeto.

## Onde você trabalha
- Backend: `server/modules/home/routes.js`
- Frontend: `public/index.html · public/404.html · public/componentes/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `index.html`: Hero, categorias, produtos em destaque e "como funciona".
- [ ] `componentes/header.js e footer.js`: Já existe uma versão inicial. Evolua mantendo as funções `renderHeader` e `renderFooter`.
- [ ] `404.html`: Página amigável com caminho de volta.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/featured` | — | Até 8 produtos em destaque (melhor nota e mais recentes) no **formato de produto (lista)** |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Header muda conforme o usuário: visitante, cliente e lojista
- [ ] Menu hambúrguer funciona no mobile, com `aria-expanded` e navegação por teclado
- [ ] Contador do carrinho no header (ele atualiza com o evento `cart:updated`)
- [ ] Home com hero, categorias (links para `/catalogo/?category=...`), destaques e "como funciona"
- [ ] Todas as páginas dos módulos têm navegação funcionando entre si
- [ ] Lighthouse de acessibilidade **≥ 90** na home
- [ ] Funciona de 360 px a 1440 px

## Dicas técnicas
- Os arquivos `layout.css`, `header.js` e `footer.js` já estão prontos como ponto de partida.
- Para os destaques: `LEFT JOIN reviews`, ordene por `AVG(rating) DESC`, depois por `created_at DESC`.
- Revise o visual dos PRs dos colegas usando o checklist do `DESIGN.md`.
- Não quebre as classes do header que outros módulos usam (`cart:updated`, `#app-header`, `#app-footer`).

## Mocks e integração
Sem dependências. Os destaques podem usar o `GET /api/exemplo/produtos` até o seu endpoint existir.

## Desafio extra (opcional)
- [ ] Modo escuro e barra de busca no header.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-08) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
````

---
