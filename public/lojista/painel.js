// MÓDULO 6 · Painel: lista, edição e remoção de produtos.
import { api } from '/js/api.js';
import { escapeHtml, formatPrice, showState, toast } from '/js/ui.js';
import { guardSeller } from './lojista.js';

const LOW_STOCK = 5;
const lista = document.getElementById('lista');
const alerta = document.getElementById('alerta');

function rowHTML(p) {
  const low = p.stock <= LOW_STOCK;
  return `
    <article class="card seller-row" data-id="${p.id}">
      <img src="${escapeHtml(p.image_url)}" alt="">
      <div>
        <h3>${escapeHtml(p.name)}</h3>
        <div class="seller-meta">${formatPrice(p.price_cents)} · ${escapeHtml(p.category)}</div>
        <span class="badge ${p.stock === 0 ? 'badge-neutral' : low ? 'badge-warning' : 'badge-success'}">
          ${p.stock === 0 ? 'Sem estoque' : `${p.stock} em estoque${low ? ' (baixo)' : ''}`}
        </span>
      </div>
      <div class="seller-actions">
        <a class="btn btn-outline" href="/lojista/produto-form.html?id=${p.id}">Editar</a>
        <button class="btn btn-danger" type="button" data-remove="${p.id}" data-name="${escapeHtml(p.name)}">Excluir</button>
      </div>
    </article>`;
}

async function carregar() {
  showState(lista, 'loading');
  try {
    const { data } = await api.get('/seller/products');
    const low = data.filter((p) => p.stock <= LOW_STOCK);
    alerta.innerHTML = low.length
      ? `<div class="alert alert-error" role="status">Atenção: ${low.length} ${low.length === 1 ? 'produto está' : 'produtos estão'} com estoque baixo ou zerado.</div>`
      : '';
    if (!data.length) {
      lista.className = 'card state';
      lista.innerHTML = '<h2>Você ainda não tem produtos</h2><p>Cadastre o primeiro para aparecer no catálogo.</p><a class="btn btn-primary" href="/lojista/produto-form.html">Cadastrar produto</a>';
      return;
    }
    lista.className = 'seller-list';
    lista.innerHTML = data.map(rowHTML).join('');
  } catch (err) {
    showState(lista, 'error', err.message);
  }
}

lista.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-remove]');
  if (!btn) return;
  if (!confirm(`Excluir "${btn.dataset.name}"? Esta ação não pode ser desfeita.`)) return;
  btn.disabled = true;
  try {
    await api.delete(`/seller/products/${btn.dataset.remove}`);
    toast('Produto excluído.', 'success');
    carregar();
  } catch (err) {
    toast(err.message, 'error');
    btn.disabled = false;
  }
});

if (guardSeller()) carregar();
