# [Módulo 7] Avaliações e favoritos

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
