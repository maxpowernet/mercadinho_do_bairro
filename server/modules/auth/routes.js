// MÓDULO 1 · Autenticação
// Endpoints (contrato completo no ARCHITECTURE.md, seção 5):
//   POST /api/auth/register   cria conta e já devolve { token, user }
//   POST /api/auth/login      devolve { token, user }
//   GET  /api/auth/me         usuário logado            (requireAuth)
//   PUT  /api/auth/me         atualiza o nome           (requireAuth)
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import db from '../../db.js';
import { ok, fail } from '../../http.js';
import { requireAuth, signToken } from '../../middleware/auth.js';

const router = Router();

const ROLES = ['cliente', 'lojista'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const findByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
const findById = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?');
const insertUser = db.prepare(
  'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
);
const updateName = db.prepare('UPDATE users SET name = ? WHERE id = ?');

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

router.post('/auth/register', (req, res) => {
  const name = text(req.body?.name);
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const role = req.body?.role;

  if (name.length < 2 || name.length > 80) return fail(res, 400, 'Informe seu nome (2 a 80 letras).');
  if (!EMAIL_RE.test(email)) return fail(res, 400, 'Informe um e-mail válido.');
  if (password.length < 6) return fail(res, 400, 'A senha precisa ter pelo menos 6 caracteres.');
  if (password.length > 72) return fail(res, 400, 'A senha pode ter no máximo 72 caracteres.');
  if (!ROLES.includes(role)) return fail(res, 400, 'Escolha o tipo de conta: cliente ou lojista.');
  if (findByEmail.get(email)) return fail(res, 400, 'Este e-mail já está cadastrado.');

  let id;
  try {
    id = insertUser.run(name, email, bcrypt.hashSync(password, 10), role).lastInsertRowid;
  } catch (err) {
    // dois cadastros ao mesmo tempo com o mesmo e-mail
    if (String(err.code).startsWith('SQLITE_CONSTRAINT')) {
      return fail(res, 400, 'Este e-mail já está cadastrado.');
    }
    throw err;
  }
  const user = findById.get(id);
  ok(res, { token: signToken(user), user }, 201);
});

router.post('/auth/login', (req, res) => {
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) return fail(res, 400, 'Informe e-mail e senha.');

  const row = findByEmail.get(email);
  // mesma mensagem para e-mail inexistente e senha errada (não revela quem tem conta)
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return fail(res, 401, 'E-mail ou senha incorretos.');
  }
  const user = publicUser(row);
  ok(res, { token: signToken(user), user });
});

router.get('/auth/me', requireAuth, (req, res) => {
  const user = findById.get(req.user.id);
  if (!user) return fail(res, 401, 'Conta não encontrada. Entre novamente.');
  ok(res, user);
});

router.put('/auth/me', requireAuth, (req, res) => {
  const name = text(req.body?.name);
  if (name.length < 2 || name.length > 80) return fail(res, 400, 'Informe seu nome (2 a 80 letras).');
  if (!findById.get(req.user.id)) return fail(res, 401, 'Conta não encontrada. Entre novamente.');

  updateName.run(name, req.user.id);
  ok(res, findById.get(req.user.id));
});

export default router;
