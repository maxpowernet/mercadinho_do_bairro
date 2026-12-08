// MÓDULO 5 · Checkout e pedidos
import { Router } from 'express';
import db from '../../db.js';
import { ok, fail } from '../../http.js';
import { requireAuth } from '../../middleware/auth.js';

const router = Router();
const PAYMENT_METHODS = new Set(['pix', 'cartao', 'dinheiro']);
const requireCustomer = [
  requireAuth,
  (req, res, next) =>
    req.user.role === 'cliente'
      ? next()
      : fail(res, 403, 'Apenas clientes podem acessar pedidos.'),
];

class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function getOrder(orderId, customerId) {
  const order = db
    .prepare(
      `SELECT id, total_cents, status, address, payment_method, created_at
         FROM orders
        WHERE id = ? AND customer_id = ?`
    )
    .get(orderId, customerId);

  if (!order) return null;

  const items = db
    .prepare(
      `SELECT oi.product_id, p.name, oi.seller_id, oi.quantity, oi.unit_price_cents
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = ?
        ORDER BY oi.id`
    )
    .all(orderId);

  return { ...order, items };
}

function getOrderId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function respondWithOrderError(res, error) {
  if (error instanceof OrderError) return fail(res, error.status, error.message);
  console.error('Erro ao processar pedido:', error);
  return fail(res, 500, 'Não foi possível processar o pedido.');
}

router.post('/orders', requireCustomer, (req, res) => {
  const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';
  const paymentMethod = req.body?.payment_method;
  if (address.length < 8) return fail(res, 400, 'O endereço deve ter no mínimo 8 caracteres.');
  if (!PAYMENT_METHODS.has(paymentMethod)) return fail(res, 400, 'Forma de pagamento inválida.');

  try {
    const orderId = db.transaction(() => {
      const cartItems = db
        .prepare(
          `SELECT ci.product_id, ci.quantity, p.seller_id, p.price_cents, p.stock
             FROM cart_items ci
             JOIN products p ON p.id = ci.product_id
            WHERE ci.user_id = ?
            ORDER BY ci.product_id`
        )
        .all(req.user.id);

      if (cartItems.length === 0) throw new OrderError(400, 'Seu carrinho está vazio.');

      let totalCents = 0;
      for (const item of cartItems) {
        if (
          !Number.isSafeInteger(item.quantity) ||
          item.quantity < 1 ||
          !Number.isSafeInteger(item.price_cents) ||
          item.price_cents < 0
        ) {
          throw new OrderError(409, 'Um ou mais produtos do carrinho têm dados inválidos.');
        }
        if (item.stock < item.quantity) {
          throw new OrderError(409, 'Estoque insuficiente para um ou mais produtos do carrinho.');
        }
        totalCents += item.price_cents * item.quantity;
        if (!Number.isSafeInteger(totalCents)) {
          throw new OrderError(400, 'O valor total do pedido é inválido.');
        }
      }

      const result = db
        .prepare(
          `INSERT INTO orders (customer_id, total_cents, address, payment_method)
           VALUES (?, ?, ?, ?)`
        )
        .run(req.user.id, totalCents, address, paymentMethod);
      const newOrderId = Number(result.lastInsertRowid);
      const insertItem = db.prepare(
        `INSERT INTO order_items (order_id, product_id, seller_id, quantity, unit_price_cents)
         VALUES (?, ?, ?, ?, ?)`
      );
      const decrementStock = db.prepare(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?'
      );

      for (const item of cartItems) {
        const stockUpdate = decrementStock.run(item.quantity, item.product_id, item.quantity);
        if (stockUpdate.changes !== 1) {
          throw new OrderError(409, 'Estoque insuficiente para um ou mais produtos do carrinho.');
        }
        insertItem.run(
          newOrderId,
          item.product_id,
          item.seller_id,
          item.quantity,
          item.price_cents
        );
      }

      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
      return newOrderId;
    }).immediate();

    return ok(res, getOrder(orderId, req.user.id), 201);
  } catch (error) {
    return respondWithOrderError(res, error);
  }
});

router.get('/orders', requireCustomer, (req, res) => {
  const orders = db
    .prepare(
      `SELECT id, total_cents, status, address, payment_method, created_at
         FROM orders
        WHERE customer_id = ?
        ORDER BY created_at DESC, id DESC`
    )
    .all(req.user.id);

  if (orders.length === 0) return ok(res, []);

  const items = db
    .prepare(
      `SELECT oi.order_id, oi.product_id, p.name, oi.seller_id, oi.quantity, oi.unit_price_cents
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         JOIN products p ON p.id = oi.product_id
        WHERE o.customer_id = ?
        ORDER BY o.created_at DESC, o.id DESC, oi.id`
    )
    .all(req.user.id);

  const itemsByOrder = new Map(orders.map((order) => [order.id, []]));
  for (const item of items) {
    itemsByOrder.get(item.order_id).push({
      product_id: item.product_id,
      name: item.name,
      seller_id: item.seller_id,
      quantity: item.quantity,
      unit_price_cents: item.unit_price_cents,
    });
  }

  return ok(res, orders.map((order) => ({ ...order, items: itemsByOrder.get(order.id) })));
});

router.get('/orders/:id', requireCustomer, (req, res) => {
  const orderId = getOrderId(req.params.id);
  if (!orderId) return fail(res, 404, 'Pedido não encontrado.');

  const order = getOrder(orderId, req.user.id);
  if (!order) return fail(res, 404, 'Pedido não encontrado.');
  return ok(res, order);
});

router.post('/orders/:id/cancel', requireCustomer, (req, res) => {
  const orderId = getOrderId(req.params.id);
  if (!orderId) return fail(res, 404, 'Pedido não encontrado.');

  try {
    db.transaction(() => {
      const order = db
        .prepare('SELECT status FROM orders WHERE id = ? AND customer_id = ?')
        .get(orderId, req.user.id);
      if (!order) throw new OrderError(404, 'Pedido não encontrado.');
      if (order.status !== 'recebido') {
        throw new OrderError(409, 'Somente pedidos recebidos podem ser cancelados.');
      }

      const items = db
        .prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?')
        .all(orderId);
      const incrementStock = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
      for (const item of items) incrementStock.run(item.quantity, item.product_id);

      const result = db
        .prepare("UPDATE orders SET status = 'cancelado' WHERE id = ? AND status = 'recebido'")
        .run(orderId);
      if (result.changes !== 1) {
        throw new OrderError(409, 'Somente pedidos recebidos podem ser cancelados.');
      }
    }).immediate();

    return ok(res, getOrder(orderId, req.user.id));
  } catch (error) {
    return respondWithOrderError(res, error);
  }
});

export default router;
