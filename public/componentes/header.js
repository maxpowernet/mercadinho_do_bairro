// MÓDULO 8 · Header global (versão inicial do instrutor).
// Muda conforme o usuário: visitante, cliente ou lojista.
// O contador do carrinho atualiza sozinho quando alguém dispara:
//   window.dispatchEvent(new Event('cart:updated'));
import { getUser, clearSession } from '/js/auth-state.js';
import { api } from '/js/api.js';
import { escapeHtml } from '/js/ui.js';

const headerCleanups = new WeakMap();
const cartRequestIds = new WeakMap();

const LINKS = {
  base: [
    { href: '/', label: 'Início' },
    { href: '/catalogo/', label: 'Catálogo' },
  ],
  visitante: [
    { href: '/auth/login.html', label: 'Entrar' },
    { href: '/auth/cadastro.html', label: 'Criar conta', primary: true },
  ],
  cliente: [
    { href: '/pedidos/meus-pedidos.html', label: 'Meus pedidos' },
    { href: '/avaliacoes/favoritos.html', label: 'Favoritos' },
    { href: '/auth/perfil.html', label: 'Perfil' },
  ],
  lojista: [
    { href: '/lojista/painel.html', label: 'Meu painel' },
    { href: '/auth/perfil.html', label: 'Perfil' },
  ],
};

function isActive(href) {
  return href === '/' ? location.pathname === '/' : location.pathname.startsWith(href);
}

function linkHTML({ href, label, primary }) {
  if (primary) {
    return `<a class="btn btn-primary" href="${href}"${isActive(href) ? ' aria-current="page"' : ''}>${label}</a>`;
  }
  return `<a href="${href}"${isActive(href) ? ' aria-current="page"' : ''}>${label}</a>`;
}

export function renderHeader(target = document.getElementById('app-header')) {
  if (!target) return;
  headerCleanups.get(target)?.();

  const user = getUser();
  const role = user?.role === 'cliente' || user?.role === 'lojista'
    ? user.role
    : 'visitante';
  const showCart = role !== 'lojista';
  const firstName = typeof user?.name === 'string'
    ? user.name.trim().split(/\s+/)[0]
    : '';

  const links = [...LINKS.base, ...LINKS[role]].map(linkHTML).join('');
  const userArea = role !== 'visitante'
    ? `${firstName ? `<span class="nav-user">Olá, ${escapeHtml(firstName)}</span>` : ''}
       <button type="button" data-logout>Sair</button>`
    : '';

  target.innerHTML = `
    <header class="site-header">
      <div class="site-header-inner">
        <a class="logo" href="/" aria-label="Mercadinho do Bairro, página inicial">
          <span class="logo-basket" aria-hidden="true">🧺</span>
          <span><span class="logo-main">Mercadinho</span> <span class="logo-sub">do Bairro</span></span>
        </a>
        <div class="header-actions">
          ${showCart ? `<a class="cart-link" href="/carrinho/carrinho.html" aria-label="Carrinho">
            <span aria-hidden="true">🛒</span><span class="cart-count" hidden>0</span></a>` : ''}
          <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Abrir menu">
            <span aria-hidden="true">☰</span>
          </button>
        </div>
        <nav class="site-nav" id="site-nav" aria-label="Principal">${links}${userArea}</nav>
      </div>
    </header>`;

  const nav = target.querySelector('#site-nav');
  const toggle = target.querySelector('.nav-toggle');

  const setMenuOpen = (open, returnFocus = false) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => {
    setMenuOpen(!nav.classList.contains('open'));
  });

  nav.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      setMenuOpen(false);
    }
  });

  target.querySelector('[data-logout]')?.addEventListener('click', () => {
    clearSession();
    location.href = '/';
  });

  const onDocumentClick = (event) => {
    if (!target.contains(event.target)) setMenuOpen(false);
  };
  const onDocumentKeydown = (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenuOpen(false, true);
    }
  };
  const onAuthChanged = () => renderHeader(target);
  const onCartUpdated = () => updateCartCount(target);

  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onDocumentKeydown);
  window.addEventListener('auth:changed', onAuthChanged);

  if (role === 'cliente') {
    void updateCartCount(target);
    window.addEventListener('cart:updated', onCartUpdated);
  }

  headerCleanups.set(target, () => {
    document.removeEventListener('click', onDocumentClick);
    document.removeEventListener('keydown', onDocumentKeydown);
    window.removeEventListener('auth:changed', onAuthChanged);
    window.removeEventListener('cart:updated', onCartUpdated);
  });
}

async function updateCartCount(target) {
  const badge = target.querySelector('.cart-count');
  if (!badge) return;
  const cartLink = badge.closest('.cart-link');
  const requestId = (cartRequestIds.get(target) || 0) + 1;
  cartRequestIds.set(target, requestId);

  try {
    const { data } = await api.get('/cart');
    if (!Array.isArray(data) || data.some((item) =>
      !item || !Number.isSafeInteger(item.quantity) || item.quantity < 1
    )) {
      throw new TypeError('A resposta do carrinho está em um formato inválido.');
    }

    const total = data.reduce((sum, item) => sum + item.quantity, 0);
    if (!Number.isSafeInteger(total)) {
      throw new RangeError('A quantidade total de itens do carrinho é inválida.');
    }

    if (!target.contains(badge) || cartRequestIds.get(target) !== requestId) return;
    badge.textContent = String(total);
    badge.hidden = total === 0;
    cartLink?.setAttribute(
      'aria-label',
      total === 0 ? 'Carrinho' : `Carrinho, ${total} ${total === 1 ? 'item' : 'itens'}`
    );
  } catch (error) {
    if (!target.contains(badge) || cartRequestIds.get(target) !== requestId) return;
    badge.hidden = true;
    cartLink?.setAttribute('aria-label', 'Carrinho');
    console.error('Não foi possível atualizar o contador do carrinho.', error);
  }
}
