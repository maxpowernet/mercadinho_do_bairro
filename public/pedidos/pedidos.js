import { api } from '/js/api.js';
import { getUser, isLogged } from '/js/auth-state.js';
import { escapeHtml, formatDate, formatPrice, getParam, showState, toast } from '/js/ui.js';

const PAYMENT_LABELS = {
  pix: 'PIX',
  cartao: 'Cartão',
  dinheiro: 'Dinheiro',
};

const STATUS_LABELS = {
  recebido: 'Recebido',
  preparando: 'Preparando',
  pronto: 'Pronto',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

function isCustomer() {
  if (!isLogged()) {
    location.href = '/auth/login.html';
    return false;
  }
  if (getUser()?.role !== 'cliente') {
    const message = 'Esta área está disponível apenas para clientes.';
    document.querySelectorAll('[data-page]').forEach((container) => showState(container, 'error', message));
    return false;
  }
  return true;
}

function itemHTML(item) {
  return `
    <article class="card order-item">
      <div>
        <strong>${escapeHtml(item.name)}</strong>
        <p>${item.quantity} × ${formatPrice(item.unit_price_cents)}</p>
      </div>
      <strong>${formatPrice(item.quantity * item.unit_price_cents)}</strong>
    </article>`;
}

function itemsHTML(items) {
  return `<div class="order-items">${items.map(itemHTML).join('')}</div>`;
}

function orderHTML(order, { showCancel = false } = {}) {
  const status = STATUS_LABELS[order.status] || order.status;
  const payment = PAYMENT_LABELS[order.payment_method] || order.payment_method;
  const canCancel = showCancel && order.status === 'recebido';
  return `
    <article class="card order-card">
      <header class="order-card-header">
        <div>
          <h2>Pedido #${order.id}</h2>
          <p>Realizado em ${escapeHtml(formatDate(order.created_at))}</p>
        </div>
        <span class="badge${order.status === 'cancelado' ? ' badge-neutral' : ' badge-success'}">${escapeHtml(status)}</span>
      </header>
      ${itemsHTML(order.items)}
      <div class="order-details">
        <p><strong>Entrega:</strong> ${escapeHtml(order.address)}</p>
        <p><strong>Pagamento:</strong> ${escapeHtml(payment)}</p>
        <p class="order-total"><span>Total</span><strong>${formatPrice(order.total_cents)}</strong></p>
      </div>
      ${canCancel ? `<div class="order-actions"><button class="btn btn-danger" type="button" data-cancel-order="${order.id}">Cancelar pedido</button></div>` : ''}
    </article>`;
}

async function loadCheckout() {
  const itemsContainer = document.getElementById('checkout-items');
  const form = document.getElementById('checkout-form');
  const total = document.getElementById('checkout-total');
  const error = document.getElementById('checkout-error');
  const submit = document.getElementById('checkout-submit');

  if (!isCustomer()) return;

  try {
    const { data: items } = await api.get('/cart');
    if (!Array.isArray(items) || items.length === 0) {
      showState(itemsContainer, 'empty', 'Seu carrinho está vazio.');
      return;
    }

    itemsContainer.innerHTML = itemsHTML(items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit_price_cents: item.price_cents,
    })));
    total.textContent = formatPrice(items.reduce((sum, item) => sum + item.price_cents * item.quantity, 0));
    form.hidden = false;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      error.hidden = true;
      submit.disabled = true;
      submit.textContent = 'Finalizando...';
      try {
        const { data: order } = await api.post('/orders', {
          address: form.elements.address.value.trim(),
          payment_method: form.elements.payment_method.value,
        });
        window.dispatchEvent(new Event('cart:updated'));
        location.href = `/pedidos/confirmacao.html?id=${encodeURIComponent(order.id)}`;
      } catch (requestError) {
        error.textContent = requestError.message;
        error.hidden = false;
      } finally {
        submit.disabled = false;
        submit.textContent = 'Finalizar pedido';
      }
    });
  } catch (error) {
    showState(itemsContainer, 'error', error.message);
  }
}

async function loadConfirmation() {
  const container = document.getElementById('confirmation');
  if (!isCustomer()) return;

  const id = getParam('id');
  if (!id || !/^[1-9]\d*$/.test(id)) {
    showState(container, 'error', 'Identificador de pedido inválido.');
    return;
  }

  try {
    const { data: order } = await api.get(`/orders/${encodeURIComponent(id)}`);
    container.innerHTML = `
      <div class="alert alert-success" role="status"><strong>Compra concluída!</strong> Seu pedido foi recebido.</div>
      ${orderHTML(order)}
      <p><a class="btn btn-primary" href="/pedidos/meus-pedidos.html">Ver meus pedidos</a></p>`;
  } catch (error) {
    showState(container, 'error', error.message);
  }
}

async function loadHistory() {
  const container = document.getElementById('order-history');
  if (!isCustomer()) return;

  try {
    const { data: orders } = await api.get('/orders');
    if (!Array.isArray(orders) || orders.length === 0) {
      showState(container, 'empty', 'Você ainda não fez nenhum pedido.');
      return;
    }
    container.innerHTML = orders.map((order) => orderHTML(order, { showCancel: true })).join('');
  } catch (error) {
    showState(container, 'error', error.message);
  }
}

const page = document.querySelector('[data-page]')?.dataset.page;
if (page === 'checkout') loadCheckout();
if (page === 'confirmation') loadConfirmation();
if (page === 'history') {
  const history = document.getElementById('order-history');
  history.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-cancel-order]');
    if (!button || !window.confirm('Tem certeza de que deseja cancelar este pedido?')) return;

    button.disabled = true;
    try {
      await api.post(`/orders/${button.dataset.cancelOrder}/cancel`);
      toast('Pedido cancelado. O estoque foi atualizado.', 'success');
      await loadHistory();
    } catch (error) {
      button.disabled = false;
      toast(error.message, 'error');
    }
  });
  loadHistory();
}
