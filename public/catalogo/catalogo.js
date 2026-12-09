// MÓDULO 2 · Catálogo: busca (com debounce), filtro por categoria e ordenação.
import { api } from '/js/api.js';
import { productCardHTML, showState } from '/js/ui.js';

const busca = document.getElementById('busca');
const categoria = document.getElementById('categoria');
const ordem = document.getElementById('ordem');
const limpar = document.getElementById('limpar');
const lista = document.getElementById('lista');
const contagem = document.getElementById('contagem');

let timer;
let requestId = 0; // descarta respostas antigas se o usuário digitar rápido

function readUrl() {
  const p = new URLSearchParams(location.search);
  busca.value = p.get('q') || '';
  ordem.value = p.get('sort') || 'recent';
  categoria.value = p.get('category') || '';
}

function writeUrl() {
  const p = new URLSearchParams();
  if (busca.value.trim()) p.set('q', busca.value.trim());
  if (categoria.value) p.set('category', categoria.value);
  if (ordem.value !== 'recent') p.set('sort', ordem.value);
  const qs = p.toString();
  history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  return qs;
}

async function carregar() {
  const qs = writeUrl();
  const id = ++requestId;
  contagem.textContent = '';
  showState(lista, 'loading');
  try {
    const { data } = await api.get('/products' + (qs ? `?${qs}` : ''));
    if (id !== requestId) return;
    if (data.length === 0) {
      showState(lista, 'empty', 'Nenhum produto encontrado. Tente outra busca ou limpe os filtros.');
      return;
    }
    contagem.textContent = `${data.length} ${data.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`;
    lista.className = 'grid grid-products';
    lista.innerHTML = data.map(productCardHTML).join('');
  } catch (err) {
    if (id !== requestId) return;
    showState(lista, 'error', err.message);
  }
}

busca.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(carregar, 300);
});
categoria.addEventListener('change', carregar);
ordem.addEventListener('change', carregar);
limpar.addEventListener('click', () => {
  busca.value = '';
  categoria.value = '';
  ordem.value = 'recent';
  carregar();
});
document.getElementById('filtros').addEventListener('submit', (e) => e.preventDefault());

async function iniciar() {
  try {
    const { data } = await api.get('/categories');
    categoria.insertAdjacentHTML(
      'beforeend',
      data.map((c) => `<option value="${c.slug}">${c.label}</option>`).join('')
    );
  } catch { /* sem categorias o filtro só fica com "Todas" */ }
  readUrl();
  carregar();
}

iniciar();
