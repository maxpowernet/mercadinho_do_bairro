import { api } from '/js/api.js';
import { isLogged, getUser, setSession } from '/js/auth-state.js';
import { destinationFor, showError, hideError } from './auth.js';

if (isLogged()) location.replace(destinationFor(getUser()));

const form = document.getElementById('form-login');
const erro = document.getElementById('erro');
const botao = document.getElementById('enviar');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideError(erro);

  const email = form.email.value.trim();
  const password = form.password.value;
  if (!email || !password) return showError(erro, 'Informe e-mail e senha.');

  botao.disabled = true;
  botao.textContent = 'Entrando...';
  try {
    const { data } = await api.post('/auth/login', { email, password });
    setSession(data.token, data.user);
    location.href = destinationFor(data.user);
  } catch (err) {
    showError(erro, err.message);
    botao.disabled = false;
    botao.textContent = 'Entrar';
  }
});

// Contas de teste: clicar preenche o formulário (e foca no botão Entrar)
document.querySelectorAll('.auth-demo-item').forEach((item) => {
  item.addEventListener('click', () => {
    form.email.value = item.dataset.email;
    form.password.value = item.dataset.password;
    hideError(erro);
    botao.focus();
  });
});
