// MÓDULO 2 · Catálogo
//   GET /api/products?q=&category=&sort=&min_price=&max_price=
//   GET /api/categories
import { Router } from 'express';
import db, { CATEGORIES } from '../../db.js';
import { ok, fail } from '../../http.js';

const router = Router();

const ORDER_BY = {
  price_asc: 'p.price_cents ASC, p.id ASC',
  price_desc: 'p.price_cents DESC, p.id ASC',
  recent: 'p.created_at DESC, p.id DESC',
};

// Aceita só inteiro >= 0 (centavos); devolve null se ausente, NaN se inválido
function parseCents(value) {
  if (value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : NaN;
}

router.get('/products', (req, res) => {
  const q = String(req.query.q ?? '').trim();
  const category = String(req.query.category ?? '').trim();
  const sort = String(req.query.sort ?? 'recent');

  if (category && !CATEGORIES.some((c) => c.slug === category)) {
    return fail(res, 400, 'Categoria inválida.');
  }
  if (!(sort in ORDER_BY)) {
    return fail(res, 400, 'Ordenação inválida. Use price_asc, price_desc ou recent.');
  }
  const min = parseCents(req.query.min_price);
  const max = parseCents(req.query.max_price);
  if (Number.isNaN(min) || Number.isNaN(max)) {
    return fail(res, 400, 'Faixa de preço inválida (use centavos, números inteiros).');
  }

  const where = [];
  const params = [];
  if (q) {
    // escapa % e _ para a busca ser literal
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    where.push(`(p.name LIKE ? ESCAPE '\\' OR p.description LIKE ? ESCAPE '\\')`);
    params.push(like, like);
  }
  if (category) { where.push('p.category = ?'); params.push(category); }
  if (min !== null) { where.push('p.price_cents >= ?'); params.push(min); }
  if (max !== null) { where.push('p.price_cents <= ?'); params.push(max); }

  const rows = db
    .prepare(
      `SELECT p.id, p.name, p.description, p.price_cents, p.stock, p.category, p.image_url,
              p.created_at, u.name AS seller_name
         FROM products p
         JOIN users u ON u.id = p.seller_id
        ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
        ORDER BY ${ORDER_BY[sort]}`
    )
    .all(...params);

  ok(res, rows);
});

router.get('/categories', (req, res) => ok(res, CATEGORIES));

export default router;
