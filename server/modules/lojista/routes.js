// MÓDULO 6 · Painel do lojista
//   GET/POST /api/seller/products · PUT/DELETE /api/seller/products/:id
//   GET /api/seller/orders · PUT /api/seller/orders/:id/status
// Todas as rotas exigem login com role = lojista.
import { Router } from 'express';
import db, { CATEGORIES } from '../../db.js';
import { ok, fail } from '../../http.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();
const seller = requireRole('lojista');
const STATUSES = ['recebido', 'preparando', 'pronto', 'entregue'];

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Valida o corpo de criar/editar produto. Devolve { error } ou { value }.
function validateProduct(body = {}) {
  const name = String(body.name ?? '').trim();
  const description = String(body.description ?? '').trim();
  const category = String(body.category ?? '').trim();
  const imageUrl = String(body.image_url ?? '').trim();
  const price = Number(body.price_cents);
  const stock = Number(body.stock);

  if (name.length < 2 || name.length > 100) return { error: 'O nome deve ter de 2 a 100 caracteres.' };
  if (description.length > 1000) return { error: 'A descrição pode ter no máximo 1000 caracteres.' };
  if (!Number.isInteger(price) || price < 1) return { error: 'O preço deve ser um valor em centavos maior que zero.' };
  if (!Number.isInteger(stock) || stock < 0) return { error: 'O estoque deve ser um número inteiro maior ou igual a zero.' };
  if (!CATEGORIES.some((c) => c.slug === category)) return { error: 'Categoria inválida.' };
  if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) return { error: 'A imagem deve ser um endereço http(s).' };

  return {
    value: { name, description, price_cents: price, stock, category, image_url: imageUrl || null },
  };
}

const findOwn = db.prepare('SELECT * FROM products WHERE id = ? AND seller_id = ?');

// ---------- Produtos ----------
router.get('/seller/products', seller, (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, description, price_cents, stock, category, image_url, created_at
         FROM products WHERE seller_id = ? ORDER BY id DESC`
    )
    .all(req.user.id);
  ok(res, rows);
});

router.post('/seller/products', seller, (req, res) => {
  const { error, value } = validateProduct(req.body);
  if (error) return fail(res, 400, error);
  const info = db
    .prepare(
      `INSERT INTO products (seller_id, name, description, price_cents, stock, category, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, value.name, value.description, value.price_cents, value.stock, value.category, value.image_url);
  res.status(201).json({ data: findOwn.get(info.lastInsertRowid, req.user.id) });
});

router.put('/seller/products/:id', seller, (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return fail(res, 400, 'Identificador de produto inválido.');
  if (!findOwn.get(id, req.user.id)) return fail(res, 404, 'Produto não encontrado.');
  const { error, value } = validateProduct(req.body);
  if (error) return fail(res, 400, error);
  db.prepare(
    `UPDATE products SET name = ?, description = ?, price_cents = ?, stock = ?, category = ?, image_url = ?
      WHERE id = ? AND seller_id = ?`
  ).run(value.name, value.description, value.price_cents, value.stock, value.category, value.image_url, id, req.user.id);
  ok(res, findOwn.get(id, req.user.id));
});

router.delete('/seller/products/:id', seller, (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return fail(res, 400, 'Identificador de produto inválido.');
  if (!findOwn.get(id, req.user.id)) return fail(res, 404, 'Produto não encontrado.');

  const sold = db.prepare('SELECT 1 FROM order_items WHERE product_id = ? LIMIT 1').get(id);
  if (sold) {
    return fail(res, 409, 'Este produto já aparece em pedidos e não pode ser removido. Zere o estoque para tirá-lo de venda.');
  }
  db.transaction(() => {
    db.prepare('DELETE FROM cart_items WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM favorites WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM reviews WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM products WHERE id = ? AND seller_id = ?').run(id, req.user.id);
  })();
  ok(res, { id });
});

// ---------- Pedidos ----------
function sellerOrder(orderId, sellerId) {
  const order = db
    .prepare(
      `SELECT o.id, o.status, o.address, o.payment_method, o.created_at, u.name AS customer_name
         FROM orders o JOIN users u ON u.id = o.customer_id
        WHERE o.id = ?
          AND EXISTS (SELECT 1 FROM order_items WHERE order_id = o.id AND seller_id = ?)`
    )
    .get(orderId, sellerId);
  if (!order) return null;
  order.items = db
    .prepare(
      `SELECT oi.product_id, p.name, oi.quantity, oi.unit_price_cents
         FROM order_items oi JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = ? AND oi.seller_id = ?`
    )
    .all(orderId, sellerId);
  order.total_cents = order.items.reduce((sum, i) => sum + i.quantity * i.unit_price_cents, 0);
  return order;
}

router.get('/seller/orders', seller, (req, res) => {
  const ids = db
    .prepare(
      `SELECT DISTINCT o.id FROM orders o
         JOIN order_items oi ON oi.order_id = o.id
        WHERE oi.seller_id = ? ORDER BY o.id DESC`
    )
    .all(req.user.id);
  ok(res, ids.map(({ id }) => sellerOrder(id, req.user.id)));
});

router.put('/seller/orders/:id/status', seller, (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return fail(res, 400, 'Identificador de pedido inválido.');
  const status = String(req.body?.status ?? '');
  if (!STATUSES.includes(status)) {
    return fail(res, 400, `Status inválido. Use: ${STATUSES.join(', ')}.`);
  }
  const order = sellerOrder(id, req.user.id);
  if (!order) return fail(res, 404, 'Pedido não encontrado.');
  if (order.status === 'cancelado') return fail(res, 409, 'Pedido cancelado não pode mudar de status.');
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  ok(res, sellerOrder(id, req.user.id));
});

export default router;
