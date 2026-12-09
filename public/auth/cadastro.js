import { api } from '/js/api.js';
import { isLogged, getUser, setSession } from '/js/auth-state.js';
import { destinationFor, showError, hideError } from './auth.js';

if (isLogged()) location.replace(destinationFor(getUser()));

const form = document.getElementById('form-cadastro');
const erro = document.getElementById('erro');
const botao = document.getElementById('enviar');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideError(erro);

  const body = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    password: form.password.value,
    role: form.role.value,
  };
  if (body.name.length < 2) return showError(erro, 'Informe seu nome.');
  if (!body.email) return showError(erro, 'Informe seu e-mail.');
  if (body.password.length < 6) return showError(erro, 'A senha precisa ter pelo menos 6 caracteres.');
  if (form.password.value !== form.confirm.value) return showError(erro, 'As senhas não são iguais.');

  botao.disabled = true;
  botao.textContent = 'Criando conta...';
  try {
    const { data } = await api.post('/auth/register', body);
    setSession(data.token, data.user);
    location.href = destinationFor(data.user);
  } catch (err) {
    showError(erro, err.message);
    botao.disabled = false;
    botao.textContent = 'Criar conta';
  }
});
