
import { api } from '/js/api.js';

import {
  showState,
  productCardHTML
} from '/js/ui.js';

const featuredProducts = document.getElementById(
  'featured-products'
);

async function loadFeaturedProducts() {

  if (!featuredProducts) return;

  featuredProducts.setAttribute('aria-busy', 'true');

  showState(
    featuredProducts,
    'loading',
    'Carregando os destaques do bairro...'
  );

  try {

    const { data } = await api.get('/featured');

    if (!Array.isArray(data) || data.length === 0) {

      showState(
        featuredProducts,
        'empty',
        'Ainda não temos produtos em destaque.'
      );

      return;
    }

    featuredProducts.className = 'grid grid-products';

    featuredProducts.innerHTML = data
      .map(productCardHTML)
      .join('');

  } catch (error) {

    showState(
      featuredProducts,
      'error',
      error.message || 'Não foi possível carregar os produtos.'
    );

  } finally {

    featuredProducts.setAttribute('aria-busy', 'false');

  }

}

loadFeaturedProducts();
