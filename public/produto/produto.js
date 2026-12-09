// MÓDULO 3 · Página do produto (usa os componentes do módulo 7)
import { api } from '/js/api.js';
import { isLogged } from '/js/auth-state.js';
import { escapeHtml, formatPrice, getParam, productCardHTML, showState, toast } from '/js/ui.js';
import { starsHTML } from '/avaliacoes/estrelas.js';
import { mountFavoriteButton } from '/avaliacoes/botao-favorito.js';
import { mountReviewList } from '/avaliacoes/lista-avaliacoes.js';
import { mountReviewForm } from '/avaliacoes/form-avaliacao.js';

const $ = (id) => document.getElementById(id);
const estado = $('estado');
const qtd = $('qtd');
let product;

function notFound(message) {
  estado.hidden = false;
  estado.className = 'card state';
  estado.innerHTML = `
    <h2>Produto não encontrado</h2>
    <p>${escapeHtml(message)}</p>
    <a class="btn btn-primary" href="/catalogo/">Voltar ao catálogo</a>`;
}

function render(p) {
  document.title = `${p.name} · Mercadinho do Bairro`;
  $('foto').src = p.image_url || '';
  $('foto').alt = p.name;
  $('nome').textContent = p.name;
  $('loja').textContent = p.seller_name;
  $('preco').textContent = formatPrice(p.price_cents);
  $('descricao').textContent = p.description || '';
  const cat = $('bc-categoria');
  cat.textContent = p.category;
  cat.href = `/catalogo/?category=${encodeURIComponent(p.category)}`;

  $('nota').innerHTML = p.review_count
    ? `${starsHTML(p.avg_rating)} <b>${p.avg_rating}</b> <span class="text-muted">(${p.review_count} ${p.review_count === 1 ? 'avaliação' : 'avaliações'})</span>`
    : '<span class="text-muted">Ainda sem avaliações</span>';

  const soldOut = p.stock <= 0;
  $('estoque').innerHTML = soldOut
    ? '<span class="badge badge-neutral">Esgotado</span>'
    : `<span class="badge badge-success">${p.stock} em estoque</span>`;
  qtd.max = String(Math.max(p.stock, 1));
  qtd.disabled = soldOut;
  $('adicionar').disabled = soldOut;
  $('adicionar').textContent = soldOut ? 'Produto esgotado' : 'Adicionar ao carrinho';
}

$('compra').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isLogged()) {
    location.href = `/auth/login.html?next=${encodeURIComponent(location.pathname + location.search)}`;
    return;
  }
  const quantity = Number(qtd.value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
    toast(`Escolha de 1 a ${product.stock} unidade(s).`, 'error');
    return;
  }
  const btn = $('adicionar');
  btn.disabled = true;
  try {
    await api.post('/cart', { product_id: product.id, quantity });
    toast('Produto adicionado ao carrinho!', 'success');
    window.dispatchEvent(new CustomEvent('cart:updated'));
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    btn.disabled = product.stock <= 0;
  }
});

async function loadRelated(p) {
  try {
    const { data } = await api.get(`/products?category=${encodeURIComponent(p.category)}`);
    const others = data.filter((x) => x.id !== p.id).slice(0, 4);
    if (!others.length) return;
    $('relacionados').innerHTML = others.map(productCardHTML).join('');
    $('relacionados-area').hidden = false;
  } catch { /* seção opcional */ }
}

async function init() {
  const raw = getParam('id');
  const id = Number(raw);
  if (!raw || !Number.isInteger(id) || id < 1) return notFound('O endereço do produto está incompleto ou inválido.');
  showState(estado, 'loading');
  try {
    ({ data: product } = await api.get(`/products/${id}`));
  } catch (err) {
    return err.status === 404 ? notFound('Esse produto não existe ou foi removido.') : showState(estado, 'error', err.message);
  }
  estado.hidden = true;
  $('produto').hidden = false;
  render(product);
  mountFavoriteButton($('favorito'), product.id);
  mountReviewForm($('form-aval'), product.id);
  mountReviewList($('lista-aval'), product.id);
  loadRelated(product);
}

init();
