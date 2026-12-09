# [Módulo 6] Painel do lojista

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
