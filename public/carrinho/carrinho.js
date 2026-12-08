
import { api } from '/js/api.js';
import {
  formatPrice,
  escapeHtml,
  showState,
  toast
} from '/js/ui.js';

// Elementos da página
const stateContainer = document.querySelector('#cart-state');
const cartContent = document.querySelector('#cart-content');
const cartItems = document.querySelector('#cart-items');
const cartSubtotal = document.querySelector('#cart-subtotal');
const cartTotal = document.querySelector('#cart-total');

let items = [];

// Atualiza o indicador do carrinho no cabeçalho
function notifyCartUpdated() {
  window.dispatchEvent(new CustomEvent('cart:updated'));
}

// Exibe o estado de carregamento, erro ou carrinho vazio
function renderState(type, message) {
  cartContent.hidden = true;
  stateContainer.hidden = false;

  showState(stateContainer, type, message);
}

// Exibe o carrinho vazio
function renderEmptyCart() {
  cartContent.hidden = true;
  stateContainer.hidden = false;

  stateContainer.className = 'card state';
  stateContainer.innerHTML = `
    <h2>Seu carrinho está vazio</h2>
    <p>Você ainda não adicionou nenhum produto.</p>
    <a href="/catalogo/" class="btn btn-primary">
      Ver produtos
    </a>
  `;
}

// Cria o HTML de cada produto
function createItemHTML(item) {
  const productId = Number(item.product_id);
  const quantity = Number(item.quantity);
  const stock = Number(item.stock);
  const unitPrice = Number(item.price_cents);
  const subtotal = unitPrice * quantity;

  const soldOut = stock <= 0;
  const maxReached = quantity >= stock;

  const image = item.image_url
    ? escapeHtml(item.image_url)
    : '';

  return `
    <article class="cart-item" data-product-id="${productId}">

      <div class="cart-item-image">
        ${
          image
            ? `<img src="${image}" alt="${escapeHtml(item.name)}">`
            : '<span aria-hidden="true">🛒</span>'
        }
      </div>

      <div class="cart-item-info">

        <h3>${escapeHtml(item.name)}</h3>

        <p class="cart-item-price">
          ${formatPrice(unitPrice)}
        </p>

        <div class="cart-quantity">

          <button
            type="button"
            data-action="decrease"
            data-id="${productId}"
            aria-label="Diminuir quantidade de ${escapeHtml(item.name)}"
            ${quantity <= 1 ? 'disabled' : ''}
          >−</button>

          <span>${quantity}</span>

          <button
            type="button"
            data-action="increase"
            data-id="${productId}"
            aria-label="Aumentar quantidade de ${escapeHtml(item.name)}"
            ${soldOut || maxReached ? 'disabled' : ''}
          >+</button>

        </div>

        ${
          soldOut
            ? '<p class="text-muted">Produto sem estoque.</p>'
            : ''
        }

      </div>

      <div class="cart-item-actions">

        <strong>${formatPrice(subtotal)}</strong>

        <button
          type="button"
          class="cart-remove"
          data-action="remove"
          data-id="${productId}"
        >
          Remover
        </button>

      </div>

    </article>
  `;
}

// Calcula e exibe os valores
function updateTotals() {
  const subtotal = items.reduce((total, item) => {
    return total +
      Number(item.price_cents) * Number(item.quantity);
  }, 0);

  cartSubtotal.textContent = formatPrice(subtotal);
  cartTotal.textContent = formatPrice(subtotal);
}

// Renderiza todos os produtos
function renderCart() {
  if (items.length === 0) {
    renderEmptyCart();
    return;
  }

  stateContainer.hidden = true;
  cartContent.hidden = false;

  cartItems.innerHTML = items.map(createItemHTML).join('');

  updateTotals();
}

// Busca os produtos na API
async function loadCart() {
  renderState('loading');

  try {
    const response = await api.get('/cart');

    items = Array.isArray(response.data)
      ? response.data
      : [];

    renderCart();

  } catch (error) {
    items = [];

    renderState(
      'error',
      error.status === 401
        ? 'Faça login para visualizar seu carrinho.'
        : error.message || 'Não foi possível carregar seu carrinho.'
    );
  }
}

// Atualiza a quantidade de um produto
async function updateQuantity(productId, quantity) {
  try {
    await api.put(`/cart/${productId}`, { quantity });

    toast('Quantidade atualizada!', 'success');

    notifyCartUpdated();
    await loadCart();

  } catch (error) {
    toast(error.message, 'error');
  }
}

// Remove um produto
async function removeItem(productId) {
  try {
    await api.delete(`/cart/${productId}`);

    toast('Produto removido do carrinho.', 'success');

    notifyCartUpdated();
    await loadCart();

  } catch (error) {
    toast(error.message, 'error');
  }
}

// Controla os botões do carrinho
cartItems.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');

  if (!button) return;

  const productId = Number(button.dataset.id);
  const action = button.dataset.action;

  const item = items.find(
    product => Number(product.product_id) === productId
  );

  if (!item) return;

  if (action === 'increase') {
    await updateQuantity(productId, Number(item.quantity) + 1);
  }

  if (action === 'decrease') {
    await updateQuantity(productId, Number(item.quantity) - 1);
  }

  if (action === 'remove') {
    await removeItem(productId);
  }
});

// Inicia a página
loadCart();
