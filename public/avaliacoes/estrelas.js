// MÓDULO 7 · Estrelas de avaliação.
//   import { starsHTML } from '/avaliacoes/estrelas.js';
//   el.innerHTML = starsHTML(4.5);   // aceita média quebrada; null = sem avaliações
import { loadStyles } from './estilos.js';

export function starsHTML(rating) {
  loadStyles();
  if (rating === null || rating === undefined) return '<span class="text-muted">Sem avaliações</span>';

  const value = Math.min(5, Math.max(0, Number(rating) || 0));
  const label = `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de 5 estrelas`;
  return `
    <span class="stars" role="img" aria-label="${label}" title="${label}">
      <span aria-hidden="true">★★★★★</span>
      <span class="stars-fill" aria-hidden="true" style="width: ${value * 20}%">★★★★★</span>
    </span>`;
}
