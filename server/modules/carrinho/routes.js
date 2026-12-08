
import { Router } from 'express';
import db from '../../db.js';
import { ok, fail } from '../../http.js';
import { requireAuth } from '../../middleware/auth.js';

const router = Router();

// GET /cart — listar itens do carrinho do usuário logado
router.get('/cart', requireAuth, (req, res) => {
  const items = db.prepare(`
    SELECT
      ci.product_id,
      ci.quantity,
      p.name,
      p.price_cents,
      p.image_url,
      p.stock
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
    ORDER BY p.name
  `).all(req.user.id);

  return ok(res, items);
});

// POST /cart — adicionar produto ao carrinho
router.post('/cart', requireAuth, (req, res) => {
  const productId = Number(req.body?.product_id);
  const quantity = Number(req.body?.quantity);

  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    return fail(res, 400, 'Produto ou quantidade inválidos.');
  }

  const addItem = db.transaction(() => {
    const product = db.prepare(`
      SELECT id, stock
      FROM products
      WHERE id = ?
    `).get(productId);

    if (!product) {
      return { error: 404, message: 'Produto não encontrado.' };
    }

    const currentItem = db.prepare(`
      SELECT quantity
      FROM cart_items
      WHERE user_id = ? AND product_id = ?
    `).get(req.user.id, productId);

    const newQuantity = (currentItem?.quantity ?? 0) + quantity;

    if (newQuantity > product.stock) {
      return { error: 400, message: 'Estoque insuficiente.' };
    }

    db.prepare(`
      INSERT INTO cart_items (user_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, product_id)
      DO UPDATE SET quantity = excluded.quantity + cart_items.quantity
    `).run(req.user.id, productId, quantity);

    const item = db.prepare(`
      SELECT
        ci.product_id,
        ci.quantity,
        p.name,
        p.price_cents,
        p.image_url,
        p.stock
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = ? AND ci.product_id = ?
    `).get(req.user.id, productId);

    return { data: item };
  });

  const result = addItem();

  if (result.error) {
    return fail(res, result.error, result.message);
  }

  return ok(res, result.data);
});

// PUT /cart/:productId — atualizar quantidade
router.put('/cart/:productId', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  const quantity = Number(req.body?.quantity);

  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    return fail(res, 400, 'Produto ou quantidade inválidos.');
  }

  const product = db.prepare(`
    SELECT id, stock
    FROM products
    WHERE id = ?
  `).get(productId);

  if (!product) {
    return fail(res, 404, 'Produto não encontrado.');
  }

  if (quantity > product.stock) {
    return fail(res, 400, 'Estoque insuficiente.');
  }

  const currentItem = db.prepare(`
    SELECT product_id
    FROM cart_items
    WHERE user_id = ? AND product_id = ?
  `).get(req.user.id, productId);

  if (!currentItem) {
    return fail(res, 404, 'Item não encontrado no carrinho.');
  }

  db.prepare(`
    UPDATE cart_items
    SET quantity = ?
    WHERE user_id = ? AND product_id = ?
  `).run(quantity, req.user.id, productId);

  const updatedItem = db.prepare(`
    SELECT
      ci.product_id,
      ci.quantity,
      p.name,
      p.price_cents,
      p.image_url,
      p.stock
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ? AND ci.product_id = ?
  `).get(req.user.id, productId);

  return ok(res, updatedItem);
});

// DELETE /cart/:productId — remover produto do carrinho
router.delete('/cart/:productId', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);

  if (!Number.isInteger(productId) || productId <= 0) {
    return fail(res, 400, 'Produto inválido.');
  }

  const result = db.prepare(`
    DELETE FROM cart_items
    WHERE user_id = ? AND product_id = ?
  `).run(req.user.id, productId);

  if (result.changes === 0) {
    return fail(res, 404, 'Item não encontrado no carrinho.');
  }

  return ok(res, { product_id: productId });
});

export default router;
