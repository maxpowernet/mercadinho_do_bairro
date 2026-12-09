// MÓDULO 3 · Página do produto
//   GET /api/products/:id  (com avg_rating e review_count)
import { Router } from 'express';
import db from '../../db.js';
import { ok, fail } from '../../http.js';

const router = Router();

router.get('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return fail(res, 400, 'Identificador de produto inválido.');

  const product = db
    .prepare(
      `SELECT p.id, p.name, p.description, p.price_cents, p.stock, p.category, p.image_url,
              p.seller_id, u.name AS seller_name,
              ROUND(AVG(r.rating), 1) AS avg_rating,
              COUNT(r.id) AS review_count
         FROM products p
         JOIN users u ON u.id = p.seller_id
         LEFT JOIN reviews r ON r.product_id = p.id
        WHERE p.id = ?
        GROUP BY p.id`
    )
    .get(id);

  if (!product) return fail(res, 404, 'Produto não encontrado.');
  ok(res, product);
});

export default router;
