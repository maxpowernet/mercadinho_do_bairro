# Arquitetura

## 1. Stack
| Camada | Tecnologia | Por quê |
|---|---|---|
| Backend | Node.js 20 + Express | Simples e popular |
| Banco | SQLite (`better-sqlite3`) | Sem instalar servidor; um arquivo só |
| Auth | JWT + `bcryptjs` | Padrão de mercado, fácil de entender |
| Frontend | HTML + CSS + JavaScript (ES Modules) | Sem build, foco nos fundamentos |
| Estilo | `tokens.css` + `base.css` + `components.css` | Identidade única |

## 2. Estrutura de pastas
```
mercadinho-do-bairro/
├── server/
│   ├── index.js              # 🔒 núcleo: monta o Express e registra módulos
│   ├── db.js                 # 🔒 conexão e schema
│   ├── seed.js               # 🔒 dados de exemplo
│   ├── middleware/
│   │   └── auth.js           # 🔒 requireAuth, requireRole('lojista')
│   └── modules/
│       ├── auth/routes.js          # Módulo 1
│       ├── catalogo/routes.js      # Módulo 2
│       ├── produto/routes.js       # Módulo 3
│       ├── carrinho/routes.js      # Módulo 4
│       ├── pedidos/routes.js       # Módulo 5
│       ├── lojista/routes.js       # Módulo 6
│       └── avaliacoes/routes.js    # Módulo 7
├── public/
│   ├── css/
│   │   ├── tokens.css        # 🔒 variáveis de design
│   │   ├── base.css          # 🔒 reset e tipografia
│   │   └── components.css    # 🔒 botão, card, input, badge...
│   ├── js/
│   │   ├── api.js            # 🔒 helper de fetch com token
│   │   ├── auth-state.js     # 🔒 getUser(), isLogged()
│   │   └── ui.js             # 🔒 toast, formatação de preço
│   ├── componentes/
│   │   ├── header.js         # Módulo 8 (versão inicial do instrutor)
│   │   └── footer.js         # Módulo 8
│   ├── index.html            # Módulo 8 (home)
│   ├── auth/                 # Módulo 1  (login.html, cadastro.html, perfil.html)
│   ├── catalogo/             # Módulo 2
│   ├── produto/              # Módulo 3
│   ├── carrinho/             # Módulo 4
│   ├── pedidos/              # Módulo 5  (checkout.html, meus-pedidos.html)
│   ├── lojista/              # Módulo 6
│   └── avaliacoes/           # Módulo 7  (favoritos.html)
├── package.json
└── *.md
```
🔒 = **arquivos do núcleo**: só o instrutor altera. Se precisar de mudança, abra uma Issue.

**Regra de ouro:** cada aluno só edita arquivos da **própria pasta** (`server/modules/<modulo>/` e `public/<modulo>/`). Isso praticamente elimina conflitos de merge.

## 3. Banco de dados
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('cliente','lojista')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  seller_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL,      -- sempre em centavos!
  stock INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,            -- padaria | hortifruti | mercearia | bebidas | artesanato | outros
  image_url TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cart_items (
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL REFERENCES users(id),
  total_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'recebido'
    CHECK (status IN ('recebido','preparando','pronto','entregue','cancelado')),
  address TEXT NOT NULL,
  payment_method TEXT NOT NULL,      -- pix | cartao | dinheiro (simulado)
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  seller_id INTEGER NOT NULL REFERENCES users(id),
  quantity INTEGER NOT NULL,
  unit_price_cents INTEGER NOT NULL  -- preço no momento da compra
);

CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (product_id, user_id)
);

CREATE TABLE favorites (
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  PRIMARY KEY (user_id, product_id)
);
```

## 4. Convenções da API
- Base: `/api`. Dados em JSON.
- **Sucesso:** `{ "data": ... }` com status 200/201.
- **Erro:** `{ "error": { "message": "Texto legível" } }` com 400, 401, 403, 404 ou 500.
- **Autenticação:** header `Authorization: Bearer <token>`.
- **Dinheiro:** sempre inteiro em centavos (`price_cents`). Formate só na tela com `formatPrice()`.
- **Nomes:** `snake_case` no JSON e no banco; `camelCase` no JavaScript.

## 5. Contrato de endpoints
Este é o **contrato entre módulos**. Não mude sem abrir uma Issue.

| Módulo | Método | Rota | Auth | Descrição |
|---|---|---|---|---|
| 1 | POST | `/api/auth/register` | — | Cria conta. Body: `name, email, password, role` |
| 1 | POST | `/api/auth/login` | — | Retorna `{ token, user }` |
| 1 | GET | `/api/auth/me` | ✔ | Usuário logado |
| 1 | PUT | `/api/auth/me` | ✔ | Atualiza o nome |
| 2 | GET | `/api/products?q=&category=&sort=` | — | Lista com filtros. `sort`: `price_asc`, `price_desc`, `recent` |
| 2 | GET | `/api/categories` | — | Lista de categorias |
| 3 | GET | `/api/products/:id` | — | Detalhe + `avg_rating` + `review_count` |
| 4 | GET | `/api/cart` | ✔ | Itens do carrinho com dados do produto |
| 4 | POST | `/api/cart` | ✔ | Body: `product_id, quantity` |
| 4 | PUT | `/api/cart/:productId` | ✔ | Body: `quantity` |
| 4 | DELETE | `/api/cart/:productId` | ✔ | Remove item |
| 5 | POST | `/api/orders` | ✔ | Body: `address, payment_method`. Cria pedido do carrinho |
| 5 | GET | `/api/orders` | ✔ | Pedidos do cliente |
| 5 | GET | `/api/orders/:id` | ✔ | Detalhe do pedido |
| 6 | GET | `/api/seller/products` | 🏪 | Produtos do lojista |
| 6 | POST | `/api/seller/products` | 🏪 | Cria produto |
| 6 | PUT | `/api/seller/products/:id` | 🏪 | Edita (só os próprios) |
| 6 | DELETE | `/api/seller/products/:id` | 🏪 | Remove |
| 6 | GET | `/api/seller/orders` | 🏪 | Pedidos que contêm itens do lojista |
| 6 | PUT | `/api/seller/orders/:id/status` | 🏪 | Body: `status` |
| 7 | GET | `/api/products/:id/reviews` | — | Lista avaliações |
| 7 | POST | `/api/products/:id/reviews` | ✔ | Body: `rating, comment` |
| 7 | GET | `/api/favorites` | ✔ | Produtos favoritos |
| 7 | POST | `/api/favorites/:productId` | ✔ | Favorita |
| 7 | DELETE | `/api/favorites/:productId` | ✔ | Desfavorita |
| 8 | GET | `/api/featured` | — | Produtos em destaque para a home |

✔ = precisa de login · 🏪 = precisa de login com `role = lojista`

## 6. Como um módulo se encaixa
Cada `routes.js` exporta um `express.Router()`. O `server/index.js` registra todos automaticamente:
```js
// server/modules/catalogo/routes.js
import { Router } from 'express';
import db from '../../db.js';

const router = Router();

router.get('/products', (req, res) => {
  const rows = db.prepare('SELECT * FROM products').all();
  res.json({ data: rows });
});

export default router;
```

No front, use sempre o helper `api.js`:
```js
import { api } from '/js/api.js';
const { data } = await api.get('/products?category=padaria');
```

## 7. Desenvolvendo sem esperar os outros (mocks)
O `seed.js` cria usuários, produtos, pedidos e avaliações de exemplo. Logins de teste:

| E-mail | Senha | Papel |
|---|---|---|
| `logista@exemplo.com` | `123456` | lojista |
| `cliente@exemplo.com` | `123456` | cliente |

Se o endpoint de outro módulo ainda não existe, use um mock local em `public/<seu-modulo>/mock.js` e troque pelo `api.js` na integração.

## 8. Variáveis de ambiente
Copie `.env.example` para `.env`:
```
PORT=3000
JWT_SECRET=troque-isto-em-producao
```

## 9. Helpers prontos do núcleo
| Arquivo | O que oferece |
|---|---|
| `server/http.js` | `ok(res, data, status)` e `fail(res, status, message)`: padrão de resposta |
| `server/db.js` | `db` (SQLite) e `CATEGORIES` |
| `server/middleware/auth.js` | `signToken(user)`, `requireAuth`, `...requireRole('lojista')`. Preenche `req.user = { id, name, role }` |
| `public/js/api.js` | `api.get/post/put/delete`: envia o token e lança `ApiError` com mensagem legível |
| `public/js/auth-state.js` | `getUser`, `isLogged`, `hasRole`, `setSession`, `clearSession` |
| `public/js/ui.js` | `formatPrice`, `escapeHtml`, `toast`, `showState`, `getParam`, `productCardHTML` |
| `public/componentes/layout.js` | `mountLayout()`: monta header e footer em `#app-header` e `#app-footer` |

**Módulos carregam sozinhos:** todo `server/modules/<nome>/routes.js` é registrado em `/api` pelo `server/index.js`. Pastas começando com `_` são ignoradas.

**Anatomia de uma página** (copie de `public/exemplo/index.html`):
```html
<link rel="stylesheet" href="/css/tokens.css"> <!-- + base.css, components.css, /componentes/layout.css -->
<div id="app-header"></div>
<main class="container page"> ... </main>
<div id="app-footer"></div>
<script type="module">
  import { mountLayout } from '/componentes/layout.js';
  mountLayout();
</script>
```

**Eventos globais:** `cart:updated` (dispare depois de mudar o carrinho; o header atualiza o contador) e `auth:changed` (disparado por `setSession`/`clearSession`).

## 10. Formato dos objetos
Todas as respostas vêm em `{ "data": ... }`. Dinheiro em centavos. Datas como texto ISO do SQLite.

```jsonc
// user (login, register, /auth/me)
{ "id": 4, "name": "Marcos Lima", "email": "cliente@exemplo.com", "role": "cliente" }
// login e register retornam: { "token": "...", "user": { ... } }

// produto (lista): catálogo, favoritos, destaques
{ "id": 1, "name": "Pão francês (6 un.)", "price_cents": 750, "image_url": "...",
  "category": "padaria", "stock": 50, "seller_name": "Padaria da Rita" }

// produto (detalhe): lista + estes campos
{ "description": "...", "seller_id": 1, "avg_rating": 4.5, "review_count": 2 }   // avg_rating = null se não há avaliações

// item do carrinho
{ "product_id": 1, "quantity": 2, "name": "...", "price_cents": 750,
  "image_url": "...", "stock": 50, "seller_name": "..." }

// pedido (com itens)
{ "id": 1, "total_cents": 2190, "status": "preparando", "address": "...",
  "payment_method": "pix", "created_at": "2026-12-01 10:30:00",
  "items": [ { "product_id": 1, "name": "...", "quantity": 2, "unit_price_cents": 750 } ] }

// avaliação
{ "id": 1, "user_name": "Marcos Lima", "rating": 5, "comment": "...", "created_at": "..." }
```
