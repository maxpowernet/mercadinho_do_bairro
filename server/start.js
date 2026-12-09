// Ponto de entrada para hospedagem (npm start).
// Se o banco ainda estiver vazio (primeiro deploy), carrega os dados de exemplo
// UMA vez; depois sobe o servidor. Nunca apaga um banco que já tem usuários.
import db from './db.js';

const { total } = db.prepare('SELECT COUNT(*) AS total FROM users').get();
if (total === 0) {
  console.log('Banco vazio: carregando dados de exemplo...');
  await import('./seed.js');
}

await import('./index.js');
