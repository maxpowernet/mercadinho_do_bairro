// MÓDULO 6 · Formulário de produto (cria; ou edita quando há ?id=).
import { api } from '/js/api.js';
import { getParam, showState, toast } from '/js/ui.js';
import { guardSeller } from './lojista.js';

const $ = (id) => document.getElementById(id);
const form = $('form');
const erro = $('erro');
const editId = getParam('id');

function showError(msg) { erro.textContent = msg; erro.hidden = false; erro.scrollIntoView({ block: 'nearest' }); }

// "12,90" -> 1290 ; inválido -> NaN
function toCents(text) {
  const clean = String(text).trim().replace(/^R\$\s*/, '').replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return NaN;
  return Math.round(Number(clean) * 100);
}

async function init() {
  const { data: cats } = await api.get('/categories');
  $('category').innerHTML = cats.map((c) => `<option value="${c.slug}">${c.label}</option>`).join('');

  if (editId) {
    $('titulo').textContent = 'Editar produto';
    showState($('estado'), 'loading');
    try {
      const { data } = await api.get('/seller/products');
      const p = data.find((x) => String(x.id) === String(editId));
      if (!p) return showState($('estado'), 'error', 'Produto não encontrado entre os seus produtos.');
      $('name').value = p.name;
      $('description').value = p.description || '';
      $('price').value = (p.price_cents / 100).toFixed(2).replace('.', ',');
      $('stock').value = p.stock;
      $('category').value = p.category;
      $('image_url').value = p.image_url || '';
    } catch (err) {
      return showState($('estado'), 'error', err.message);
    }
  }
  $('estado').replaceChildren();
  form.hidden = false;
  $('name').focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  erro.hidden = true;
  const price_cents = toCents($('price').value);
  if (!Number.isInteger(price_cents) || price_cents < 1) return showError('Informe um preço válido, como 12,90.');
  const body = {
    name: $('name').value,
    description: $('description').value,
    price_cents,
    stock: Number($('stock').value),
    category: $('category').value,
    image_url: $('image_url').value,
  };
  const btn = $('salvar');
  btn.disabled = true;
  try {
    if (editId) await api.put(`/seller/products/${editId}`, body);
    else await api.post('/seller/products', body);
    toast('Produto salvo!', 'success');
    setTimeout(() => (location.href = '/lojista/painel.html'), 600);
  } catch (err) {
    showError(err.message);
    btn.disabled = false;
  }
});

if (guardSeller()) init().catch((err) => showState($('estado'), 'error', err.message));
