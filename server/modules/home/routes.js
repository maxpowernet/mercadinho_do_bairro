import { Router } from 'express';

import db from '../../db.js';
import { ok } from '../../http.js';

const router = Router();

// GET /api/featured
router.get('/featured', (req, res) => {

  const products = db.prepare(`
    SELECT
      p.id,
      p.name,
      p.price_cents,
      p.image_url,
      p.category,
      p.stock,
      u.name AS seller_name,
      ROUND(AVG(r.rating), 1) AS avg_rating,
      COUNT(r.id) AS review_count

    FROM products p

    JOIN users u
      ON u.id = p.seller_id

    LEFT JOIN reviews r
      ON r.product_id = p.id

    GROUP BY p.id, u.name

    ORDER BY
      avg_rating DESC,
      p.created_at DESC

    LIMIT 8
  `).all();

  return ok(res, products);

});

export default router;
