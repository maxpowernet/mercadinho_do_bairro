// MÓDULO 7 · Botão de favoritar.
//   import { mountFavoriteButton } from '/avaliacoes/botao-favorito.js';
//   mountFavoriteButton(container, productId);
// Opções: { compact: só o coração, initial: já sabe se é favorito, onChange(favorito) }
import { api } from '/js/api.js';
import { isLogged } from '/js/auth-state.js';
import { toast } from '/js/ui.js';
import { loadStyles } from './estilos.js';

export function mountFavoriteButton(container, productId, { compact = false, initial, onChange } = {}) {
  loadStyles();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = compact ? 'fav-btn fav-btn-compact' : 'btn btn-outline fav-btn';
  container.replaceChildren(button);

  let favorite = Boolean(initial);

  function render() {
    const action = favorite ? 'Remover dos favoritos' : 'Favoritar';
    const heart = favorite ? '♥' : '♡';
    button.innerHTML = compact
      ? `<span aria-hidden="true">${heart}</span>`
      : `<span aria-hidden="true">${heart}</span> ${favorite ? 'Favoritado' : 'Favoritar'}`;
    button.setAttribute('aria-pressed', String(favorite));
    button.setAttribute('aria-label', action);
    button.title = action;
  }

  async function loadInitial() {
    button.disabled = true;
    try {
      const { data } = await api.get('/favorites');
      favorite = data.some((p) => p.id === Number(productId));
    } catch {
      // Sem o estado atual, o botão começa desmarcado (favoritar é idempotente).
    }
    button.disabled = false;
    render();
  }

  button.addEventListener('click', async () => {
    if (!isLogged()) {
      location.href = '/auth/login.html';
      return;
    }
    button.disabled = true;
    favorite = !favorite; // muda na hora; desfaz se o servidor recusar
    render();
    try {
      if (favorite) await api.post(`/favorites/${productId}`);
      else await api.delete(`/favorites/${productId}`);
      onChange?.(favorite);
    } catch (err) {
      favorite = !favorite;
      render();
      toast(err.message, 'error');
    }
    button.disabled = false;
  });

  render();
  if (initial === undefined && isLogged()) loadInitial();
}
