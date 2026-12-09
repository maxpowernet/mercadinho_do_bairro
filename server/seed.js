// 🔒 NÚCLEO. Recria os dados de exemplo: `npm run seed`
// Atenção: apaga tudo e recria o banco de desenvolvimento.
import bcrypt from 'bcryptjs';
import db, { CATEGORIES } from './db.js';

// Imagem de exemplo (SVG com emoji), funciona offline
const img = (emoji, bg) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='${bg}'/><text x='200' y='175' font-size='110' text-anchor='middle'>${emoji}</text></svg>`
  );

const reset = db.transaction(() => {
  for (const t of ['favorites', 'reviews', 'order_items', 'orders', 'cart_items', 'products', 'users']) {
    db.prepare(`DELETE FROM ${t}`).run();
  }
  db.prepare('DELETE FROM sqlite_sequence').run();
});
reset();

// ---------- Usuários (senha de todos: 123456) ----------
const hash = bcrypt.hashSync('123456', 10);
const addUser = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
const user = (name, email, role) => addUser.run(name, email, hash, role).lastInsertRowid;

// Nome do lojista = nome da loja
const rita = user('Padaria da Rita', 'logista@exemplo.com', 'lojista');
const joao = user('Hortifruti do João', 'joao@exemplo.com', 'lojista');
const marta = user('Ateliê da Marta', 'marta@exemplo.com', 'lojista');
const marcos = user('Marcos Lima', 'cliente@exemplo.com', 'cliente');
const ana = user('Ana Paula', 'ana@exemplo.com', 'cliente');

// ---------- Produtos (preço em CENTAVOS) ----------
const addProduct = db.prepare(
  `INSERT INTO products (seller_id, name, description, price_cents, stock, category, image_url)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);
const product = (seller, name, description, price, stock, category, emoji, bg) =>
  addProduct.run(seller, name, description, price, stock, category, img(emoji, bg)).lastInsertRowid;

const paoFrances = product(rita, 'Pão francês (6 un.)', 'Crocante por fora, macio por dentro. Saindo do forno toda manhã, às 6h.', 750, 50, 'padaria', '🥖', '#FFF1E6');
const boloCenoura = product(rita, 'Bolo de cenoura com chocolate', 'Receita da casa, cobertura generosa. Serve 8 fatias.', 2800, 8, 'padaria', '🎂', '#FDE7D3');
const sonho = product(rita, 'Sonho de creme', 'Massa fofinha recheada com creme de baunilha.', 650, 20, 'padaria', '🍩', '#FFF1E6');
const paoQueijo = product(rita, 'Pão de queijo (500 g)', 'Congelado, pronto para assar em 20 minutos.', 2200, 15, 'padaria', '🧀', '#FEF3C7');

const banana = product(joao, 'Banana prata (kg)', 'Doce e firme, direto do sítio.', 690, 40, 'hortifruti', '🍌', '#FEF9C3');
const tomate = product(joao, 'Tomate (kg)', 'Tomate vermelho, ótimo para molho e salada.', 850, 30, 'hortifruti', '🍅', '#FEE2E2');
const alface = product(joao, 'Alface crespa', 'Colhida no dia. Maço grande.', 350, 25, 'hortifruti', '🥬', '#E8F7EE');
const laranja = product(joao, 'Laranja pera (kg)', 'Suculenta, perfeita para suco.', 500, 60, 'hortifruti', '🍊', '#FFEDD5');
const abacate = product(joao, 'Abacate (unid.)', 'Grande e cremoso. Esgotado: volta na semana que vem.', 900, 0, 'hortifruti', '🥑', '#ECFCCB');
const cafe = product(joao, 'Café artesanal moído (250 g)', 'Torra média, notas de chocolate. Produtor da região.', 1800, 12, 'mercearia', '☕', '#F5E6D3');
const suco = product(joao, 'Suco de laranja integral (1 L)', 'Sem açúcar e sem conservantes.', 1200, 18, 'bebidas', '🧃', '#FFEDD5');

const caneca = product(marta, 'Caneca de cerâmica pintada à mão', 'Cada peça é única. 300 ml.', 4500, 10, 'artesanato', '🏺', '#F3E8FF');
const macrame = product(marta, 'Vaso de macramê', 'Suporte de parede em fio de algodão cru.', 6200, 5, 'artesanato', '🪴', '#ECFCCB');
const sabonete = product(marta, 'Sabonete artesanal de lavanda', 'Feito com óleos vegetais. 90 g.', 1400, 30, 'artesanato', '🧼', '#EDE9FE');

// ---------- Avaliações ----------
const addReview = db.prepare('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)');
addReview.run(paoFrances, marcos, 5, 'O melhor pão do bairro, sempre quentinho!');
addReview.run(paoFrances, ana, 4, 'Muito bom, só chegou um pouco frio.');
addReview.run(boloCenoura, marcos, 5, 'Cobertura perfeita. Já pedi três vezes.');
addReview.run(banana, ana, 5, 'Bananas doces e no ponto.');
addReview.run(cafe, marcos, 4, 'Aroma incrível. Gostaria de um tamanho maior.');
addReview.run(caneca, ana, 5, 'Linda e bem acabada. Presente perfeito.');

// ---------- Favoritos ----------
const addFav = db.prepare('INSERT INTO favorites (user_id, product_id) VALUES (?, ?)');
addFav.run(marcos, boloCenoura);
addFav.run(marcos, cafe);
addFav.run(ana, caneca);

// ---------- Um pedido de exemplo do Marcos ----------
const items = [
  { id: paoFrances, seller: rita, qty: 2, price: 750 },
  { id: banana, seller: joao, qty: 1, price: 690 },
];
const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
const orderId = db
  .prepare(`INSERT INTO orders (customer_id, total_cents, status, address, payment_method) VALUES (?, ?, 'preparando', ?, 'pix')`)
  .run(marcos, total, 'Rua das Acácias, 120, apto 32').lastInsertRowid;
const addItem = db.prepare(
  'INSERT INTO order_items (order_id, product_id, seller_id, quantity, unit_price_cents) VALUES (?, ?, ?, ?, ?)'
);
for (const i of items) addItem.run(orderId, i.id, i.seller, i.qty, i.price);

console.log('Banco recriado com dados de exemplo.');
console.log(`  ${CATEGORIES.length} categorias, 5 usuários, 14 produtos, 6 avaliações, 1 pedido.`);
console.log('  Logins (senha 123456): logista@exemplo.com (lojista) · cliente@exemplo.com (cliente)');
