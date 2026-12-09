// MÓDULO 6 · Funções comuns às páginas do painel.
import { getUser, hasRole } from '/js/auth-state.js';
import { showState } from '/js/ui.js';

// Garante login de lojista. Devolve false (e redireciona) se não for.
export function guardSeller() {
  if (!getUser()) {
    location.href = `/auth/login.html?next=${encodeURIComponent(location.pathname + location.search)}`;
    return false;
  }
  if (!hasRole('lojista')) {
    location.href = '/catalogo/';
    return false;
  }
  return true;
}

export { showState };
