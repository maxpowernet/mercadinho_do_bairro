// MÓDULO 7 · Formulário de avaliação.
//   import { mountReviewForm } from '/avaliacoes/form-avaliacao.js';
//   mountReviewForm(container, productId);
// Depois de enviar, dispara em window o evento `review:created` ({ detail: { productId } }).
import { api } from '/js/api.js';
import { isLogged } from '/js/auth-state.js';
import { escapeHtml } from '/js/ui.js';
import { loadStyles } from './estilos.js';

export function mountReviewForm(container, productId) {
  loadStyles();

  if (!isLogged()) {
    container.innerHTML = '<p class="text-muted"><a href="/auth/login.html">Entre</a> para avaliar este produto.</p>';
    return;
  }

  const prefix = `review-${productId}`;
  const options = [1, 2, 3, 4, 5]
    .map(
      (n) => `
        <input class="visually-hidden" type="radio" name="rating" id="${prefix}-${n}" value="${n}" required>
        <label for="${prefix}-${n}">
          <span aria-hidden="true">★</span><span class="visually-hidden">${n} de 5 estrelas</span>
        </label>`
    )
    .join('');

  container.innerHTML = `
    <form class="card review-form">
      <fieldset class="rating-input">
        <legend>Sua nota</legend>
        ${options}
      </fieldset>
      <div class="field">
        <label for="${prefix}-comment">Comentário (opcional)</label>
        <textarea class="input" id="${prefix}-comment" name="comment" rows="3" maxlength="500"></textarea>
      </div>
      <div class="review-message" aria-live="polite"></div>
      <button class="btn btn-primary" type="submit">Enviar avaliação</button>
    </form>`;

  const form = container.querySelector('form');
  const labels = [...form.querySelectorAll('.rating-input label')];
  const message = form.querySelector('.review-message');
  const submit = form.querySelector('[type="submit"]');

  const paint = () => {
    const rating = Number(form.elements.rating.value);
    labels.forEach((label, i) => label.classList.toggle('on', i < rating));
  };
  form.addEventListener('change', paint);

  const show = (type, text) => {
    message.innerHTML = `<p class="alert alert-${type}">${escapeHtml(text)}</p>`;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    submit.textContent = 'Enviando...';
    message.innerHTML = '';
    try {
      await api.post(`/products/${productId}/reviews`, {
        rating: Number(form.elements.rating.value),
        comment: form.elements.comment.value,
      });
      // Cada pessoa avalia uma vez: troca o formulário pelo agradecimento.
      container.innerHTML = '<p class="alert alert-success" role="status">Valeu! Sua avaliação foi publicada.</p>';
      window.dispatchEvent(new CustomEvent('review:created', { detail: { productId: Number(productId) } }));
    } catch (err) {
      show('error', err.message);
      submit.disabled = false;
      submit.textContent = 'Enviar avaliação';
    }
  });
}
