// MÓDULO 7 · Lista de avaliações com média e ordenação (desafio extra).
//   import { mountReviewList } from '/avaliacoes/lista-avaliacoes.js';
//   mountReviewList(container, productId);
// Recarrega sozinha quando o formulário dispara `review:created`.
import { api } from '/js/api.js';
import { escapeHtml, formatDate, showState } from '/js/ui.js';
import { starsHTML } from './estrelas.js';

export function mountReviewList(container, productId) {
  const selectId = `sort-${productId}`;
  container.innerHTML = `
    <p class="review-summary"></p>
    <div class="field">
      <label for="${selectId}">Ordenar por</label>
      <select class="input" id="${selectId}">
        <option value="recent">Mais recentes</option>
        <option value="rating">Melhor nota</option>
      </select>
    </div>
    <div class="review-items"></div>`;

  const summary = container.querySelector('.review-summary');
  const select = container.querySelector('select');
  const items = container.querySelector('.review-items');
  let latest = 0; // ignora respostas antigas se trocarem a ordem rápido

  async function load() {
    const request = ++latest;
    showState(items, 'loading');
    try {
      const { data } = await api.get(`/products/${productId}/reviews?sort=${select.value}`);
      if (request !== latest) return;

      const average = data.length ? data.reduce((sum, r) => sum + r.rating, 0) / data.length : null;
      const count = data.length === 1 ? '1 avaliação' : `${data.length} avaliações`;
      summary.innerHTML = `${starsHTML(average)} <span class="text-muted">${count}</span>`;
      if (!data.length) return showState(items, 'empty', 'Ninguém avaliou ainda. Seja a primeira pessoa!');

      items.className = 'review-items grid';
      items.innerHTML = data.map((r) => `
        <article class="card">
          <strong>${escapeHtml(r.user_name)}</strong> ${starsHTML(r.rating)}
          <div class="text-muted">${formatDate(r.created_at)}</div>
          ${r.comment ? `<p>${escapeHtml(r.comment)}</p>` : ''}
        </article>`).join('');
    } catch (err) {
      if (request !== latest) return;
      summary.innerHTML = '';
      showState(items, 'error', err.message);
      items.insertAdjacentHTML('beforeend', '<button class="btn btn-outline" type="button">Tentar de novo</button>');
      items.querySelector('button').addEventListener('click', load);
    }
  }

  select.addEventListener('change', load);
  window.addEventListener('review:created', (event) => {
    if (event.detail.productId === Number(productId)) load();
  });
  load();
}
