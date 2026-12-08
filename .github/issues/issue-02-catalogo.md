# [Módulo 2] Catálogo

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
