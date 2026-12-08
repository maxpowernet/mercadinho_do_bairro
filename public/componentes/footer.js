// MÓDULO 8 · Footer global (versão inicial do instrutor).
export function renderFooter(target = document.getElementById('app-footer')) {
  if (!target) return;
  target.innerHTML = `
    <footer class="site-footer">
      <div class="site-footer-inner">
        <div class="site-footer-brand">
          <a class="site-footer-logo" href="/" aria-label="Mercadinho do Bairro, página inicial">
            <span class="site-footer-logo-mark" aria-hidden="true">🧺</span>
            <span><span class="site-footer-logo-main">Mercadinho</span> <span class="site-footer-logo-sub">do Bairro</span></span>
          </a>
          <p>Produtos fresquinhos e feitos por quem é do seu bairro.</p>
        </div>
        <nav class="site-footer-nav" aria-label="Links do rodapé">
          <a href="/">Início</a>
          <a href="/catalogo/">Catálogo</a>
          <a href="/auth/login.html">Entrar</a>
          <a href="/auth/cadastro.html">Criar conta</a>
        </nav>
        <div class="site-footer-meta">
          <p>Feito com carinho pela turma.</p>
          <small>© ${new Date().getFullYear()} Mercadinho do Bairro. Projeto do curso de Desenvolvimento Web.</small>
        </div>
      </div>
    </footer>`;
}
