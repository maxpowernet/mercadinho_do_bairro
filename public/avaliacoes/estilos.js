// MÓDULO 7 · Carrega o CSS do módulo em qualquer página que importar um componente daqui.
const HREF = '/avaliacoes/avaliacoes.css';

export function loadStyles() {
  if (document.querySelector(`link[href="${HREF}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = HREF;
  document.head.appendChild(link);
}
