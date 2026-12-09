// MÓDULO 7 · Página "Meus favoritos"
import { mountLayout } from '/componentes/layout.js';
import { mountFavoritesGrid } from './grade-favoritos.js';

mountLayout();

mountFavoritesGrid(document.getElementById('favoritos'), {
  onRemove: () => document.getElementById('titulo').focus(),
});
