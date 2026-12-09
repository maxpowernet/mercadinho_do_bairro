// MÓDULO 6 · Pedidos recebidos e atualização de status.
import { api } from '/js/api.js';
import { escapeHtml, formatDate, formatPrice, showState, toast } from '/js/ui.js';
import { guardSeller } from './lojista.js';

const STATUSES = [
  ['recebido', 'Recebido'], ['preparando', 'Preparando'], ['pronto', 'Pronto'], ['entregue', 'Entregue'],
];
const lista = document.getElementById('lista');

function orderHTML(o) {
  const cancelled = o.status === 'cancelado';
  const options = STATUSES.map(([v, l]) => `<option value="${v}"${v === o.status ? ' selected' : ''}>${l}</option>`).join('');
  return `
    <article class="card order-card" data-id="${o.id}">
      <div class="order-head">
        <h2>Pedido #${o.id}</h2>
        <span class="text-muted">${formatDate(o.created_at)} · ${escapeHtml(o.customer_name)}</span>
      </div>
      <ul class="order-items">
        ${o.items.map((i) => `<li>${i.quantity}× ${escapeHtml(i.name)} — ${formatPrice(i.unit_price_cents)}</li>`).join('')}
      </ul>
      <p class="seller-meta">Entrega: ${escapeHtml(o.address)} · Pagamento: ${escapeHtml(o.payment_method)}</p>
      <p><b>Seu total: ${formatPrice(o.total_cents)}</b></p>
      ${cancelled
        ? '<span class="badge badge-neutral">Cancelado</span>'
        : `<div class="field"><label for="st-${o.id}">Status</label>
           <select class="input" id="st-${o.id}" data-status="${o.id}">${options}</select></div>`}
    </article>`;
}

async function carregar() {
  showState(lista, 'loading');
  try {
    const { data } = await api.get('/seller/orders');
    if (!data.length) return showState(lista, 'empty', 'Nenhum pedido recebido ainda.');
    lista.className = 'seller-list';
    lista.innerHTML = data.map(orderHTML).join('');
  } catch (err) {
    showState(lista, 'error', err.message);
  }
}

lista.addEventListener('change', async (e) => {
  const sel = e.target.closest('[data-status]');
  if (!sel) return;
  sel.disabled = true;
  try {
    await api.put(`/seller/orders/${sel.dataset.status}/status`, { status: sel.value });
    toast('Status atualizado.', 'success');
  } catch (err) {
    toast(err.message, 'error');
    carregar();
    return;
  }
  sel.disabled = false;
});

if (guardSeller()) carregar();
