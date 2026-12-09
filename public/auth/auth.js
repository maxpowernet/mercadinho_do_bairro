// Módulo 1 · funções usadas pelas 3 telas de autenticação.
import { getParam } from '/js/ui.js';

// Para onde ir depois de entrar: ?next=/caminho (só caminhos do próprio site) ou a tela do perfil.
export function destinationFor(user) {
  const next = getParam('next');
  if (next && next.startsWith('/') && !next.startsWith('//')) return next;
  return user.role === 'lojista' ? '/lojista/painel.html' : '/catalogo/';
}

export function showError(box, message) {
  box.textContent = message;
  box.hidden = false;
}

export function hideError(box) {
  box.hidden = true;
  box.textContent = '';
}
