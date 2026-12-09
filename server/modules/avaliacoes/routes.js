// MÓDULO 7 · Avaliações e favoritos
// Endpoints deste módulo (contrato completo no ARCHITECTURE.md, seção 5):
//   GET/POST /products/:id/reviews
//   GET /favorites
//   POST/DELETE /favorites/:productId
import { Router } from 'express';
import db from '../../db.js';
import { ok, fail } from '../../http.js';
import { requireAuth } from '../../middleware/auth.js';

const router = Router();
const MAX_COMMENT = 500;

const productExists = (id) => Boolean(db.prepare('SELECT 1 FROM products WHERE id = ?').get(id));

const REVIEW_SELECT = `
  SELECT r.id, u.name AS user_name, r.rating, r.comment, r.created_at
    FROM reviews r
    JOIN users u ON u.id = r.user_id`;

// ?sort=recent (padrão) | rating (melhor nota). Só valores desta lista entram no SQL.
const REVIEW_ORDER = {
  recent: 'r.created_at DESC, r.id DESC',
  rating: 'r.rating DESC, r.created_at DESC, r.id DESC',
};

router.get('/products/:id/reviews', (req, res) => {
  const productId = Number(req.params.id);
  if (!productExists(productId)) return fail(res, 404, 'Produto não encontrado.');

  const sort = req.query.sort ?? 'recent';
  if (!Object.hasOwn(REVIEW_ORDER, sort)) return fail(res, 400, 'Ordenação inválida. Use recent ou rating.');

  const rows = db
    .prepare(`${REVIEW_SELECT} WHERE r.product_id = ? ORDER BY ${REVIEW_ORDER[sort]}`)
    .all(productId);
  ok(res, rows);
});

router.post('/products/:id/reviews', requireAuth, (req, res) => {
  const productId = Number(req.params.id);
  if (!productExists(productId)) return fail(res, 404, 'Produto não encontrado.');

  const { rating } = req.body ?? {};
  const comment = req.body?.comment ?? '';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail(res, 400, 'A nota deve ser um número inteiro de 1 a 5.');
  }
  if (typeof comment !== 'string' || comment.trim().length > MAX_COMMENT) {
    return fail(res, 400, `O comentário deve ter no máximo ${MAX_COMMENT} caracteres.`);
  }

  try {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)')
      .run(productId, req.user.id, rating, comment.trim());
    ok(res, db.prepare(`${REVIEW_SELECT} WHERE r.id = ?`).get(lastInsertRowid), 201);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') return fail(res, 409, 'Você já avaliou este produto.');
    throw err;
  }
});

router.get('/favorites', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT p.id, p.name, p.price_cents, p.image_url, p.category, p.stock,
              u.name AS seller_name
         FROM favorites f
         JOIN products p ON p.id = f.product_id
         JOIN users u ON u.id = p.seller_id
        WHERE f.user_id = ?
        ORDER BY p.name`
    )
    .all(req.user.id);
  ok(res, rows);
});

router.post('/favorites/:productId', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  if (!productExists(productId)) return fail(res, 404, 'Produto não encontrado.');

  db.prepare('INSERT OR IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)').run(req.user.id, productId);
  ok(res, { product_id: productId, favorite: true });
});

router.delete('/favorites/:productId', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?').run(req.user.id, productId);
  ok(res, { product_id: productId, favorite: false });
});

export default router;
