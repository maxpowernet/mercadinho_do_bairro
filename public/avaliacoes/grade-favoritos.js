// MÓDULO 7 · Grade de favoritos, com carregando, vazio, erro e sem login.
import { api } from '/js/api.js';
import { isLogged } from '/js/auth-state.js';
import { productCardHTML, showState, toast } from '/js/ui.js';
import { mountFavoriteButton } from './botao-favorito.js';

// onRemove(productId) é chamado depois que um produto sai da grade.
export function mountFavoritesGrid(area, { onRemove } = {}) {
  const addAction = (html) => area.insertAdjacentHTML('beforeend', html);

  function showLogin() {
    showState(area, 'empty', 'Entre para ver seus favoritos.');
    addAction('<a class="btn btn-primary" href="/auth/login.html">Entrar</a>');
  }

  function showEmpty() {
    showState(area, 'empty', 'Nenhum favorito ainda. Toque no ♥ do que você curtir!');
    addAction('<a class="btn btn-primary" href="/catalogo/">Ver produtos</a>');
  }

  function renderGrid(products) {
    area.className = 'grid grid-products';
    area.innerHTML = '';
    for (const product of products) {
      const item = document.createElement('div');
      item.className = 'fav-item';
      item.innerHTML = `${productCardHTML(product)}<div class="fav-slot"></div>`;
      area.appendChild(item);

      mountFavoriteButton(item.querySelector('.fav-slot'), product.id, {
        compact: true,
        initial: true,
        onChange(favorite) {
          if (favorite) return;
          item.remove();
          toast(`${product.name} saiu dos favoritos.`, 'success');
          if (!area.children.length) showEmpty();
          onRemove?.(product.id);
        },
      });
    }
  }

  async function load() {
    if (!isLogged()) return showLogin();
    showState(area, 'loading');
    try {
      const { data } = await api.get('/favorites');
      if (data.length) renderGrid(data);
      else showEmpty();
    } catch (err) {
      if (err.status === 401) return showLogin();
      showState(area, 'error', err.message);
      addAction('<button class="btn btn-outline" type="button">Tentar de novo</button>');
      area.querySelector('button').addEventListener('click', load);
    }
  }

  load();
  return { reload: load };
}
