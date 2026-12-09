import { api } from '/js/api.js';
import { getToken, isLogged, setSession, clearSession } from '/js/auth-state.js';
import { escapeHtml, showState, toast } from '/js/ui.js';
import { showError, hideError } from './auth.js';

if (!isLogged()) location.replace('/auth/login.html?next=/auth/perfil.html');

const area = document.getElementById('conteudo');
const ROLES = { cliente: 'Cliente', lojista: 'Lojista' };

async function carregar() {
  showState(area, 'loading');
  try {
    const { data: user } = await api.get('/auth/me');
    desenhar(user);
  } catch (err) {
    if (err.status === 401) return location.replace('/auth/login.html?next=/auth/perfil.html');
    showState(area, 'error', err.message);
  }
}

function desenhar(user) {
  area.className = '';
  area.innerHTML = `
    <div class="alert alert-error" id="erro" role="alert" hidden></div>
    <form id="form-perfil" novalidate>
      <div class="field">
        <label for="name">Nome</label>
        <input class="input" id="name" name="name" type="text" autocomplete="name" maxlength="80" required value="${escapeHtml(user.name)}">
      </div>
      <p class="auth-readonly"><b>E-mail:</b> ${escapeHtml(user.email)}<br>
        <b>Tipo de conta:</b> ${escapeHtml(ROLES[user.role] || user.role)}</p>
      <div class="auth-actions">
        <button class="btn btn-primary" type="submit" id="salvar">Salvar alterações</button>
        <button class="btn btn-outline" type="button" id="sair">Sair da conta</button>
      </div>
    </form>`;

  const form = document.getElementById('form-perfil');
  const erro = document.getElementById('erro');
  const salvar = document.getElementById('salvar');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideError(erro);
    const name = form.name.value.trim();
    if (name.length < 2) return showError(erro, 'Informe seu nome.');

    salvar.disabled = true;
    salvar.textContent = 'Salvando...';
    try {
      const { data } = await api.put('/auth/me', { name });
      setSession(getToken(), data); // atualiza o nome mostrado no header
      toast('Perfil atualizado!', 'success');
    } catch (err) {
      showError(erro, err.message);
    } finally {
      salvar.disabled = false;
      salvar.textContent = 'Salvar alterações';
    }
  });

  document.getElementById('sair').addEventListener('click', () => {
    clearSession();
    location.href = '/';
  });
}

carregar();
