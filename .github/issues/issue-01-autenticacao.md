# [Módulo 1] Autenticação

**Responsável:** @TalkyK  
**Branch:** `feature/modulo-1-autenticacao`  
**Dificuldade:** ⭐⭐⭐  
**Depende de:** Núcleo (nenhuma)

## Objetivo
Permitir que visitantes criem conta, entrem, saiam e editem o perfil. Todos os outros módulos dependem do seu login.

## Onde você trabalha
- Backend: `server/modules/auth/routes.js`
- Frontend: `public/auth/`

> Só edite arquivos do seu módulo. Precisa mudar algo do núcleo (🔒)? Abra uma Issue de "Mudança no núcleo".

## Páginas e arquivos
- [ ] `login.html`: E-mail e senha. Mostra erro da API. Após entrar: lojista vai para `/lojista/painel.html`, cliente para `/catalogo/`.
- [ ] `cadastro.html`: Nome, e-mail, senha (mín. 6 caracteres) e tipo de conta (`cliente` ou `lojista`).
- [ ] `perfil.html`: Mostra os dados do usuário, permite editar o nome e sair.

## Endpoints
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | — | Cria a conta. Body: `name, email, password, role`. Retorna **201** com `{ data: { token, user } }` |
| POST | `/api/auth/login` | — | Body: `email, password`. Retorna `{ data: { token, user } }` |
| GET | `/api/auth/me` | ✔ | Retorna o usuário logado |
| PUT | `/api/auth/me` | ✔ | Atualiza o nome. Retorna o usuário atualizado |

✔ = login · 🏪 = login de lojista. Formato das respostas: `{ "data": ... }` ou `{ "error": { "message": "..." } }`.

## Critérios de aceite
- [ ] Senha guardada com hash (`bcryptjs`); `password_hash` nunca aparece em nenhuma resposta
- [ ] E-mail repetido retorna **409** com a mensagem "E-mail já cadastrado."
- [ ] Login com dados errados retorna **401** com mensagem amigável
- [ ] Rotas protegidas retornam **401** sem token
- [ ] Após o login, o token e o usuário ficam salvos (`setSession` de `/js/auth-state.js`) e o header muda sozinho
- [ ] Lojista e cliente veem menus diferentes no header
- [ ] Formulários com `label`, validação no servidor e mensagens de erro visíveis

## Dicas técnicas
- Use `signToken(user)` de `server/middleware/auth.js`: ele já gera o JWT de 7 dias.
- `bcrypt.hashSync(senha, 10)` para criar e `bcrypt.compareSync(senha, hash)` para conferir.
- Valide `role` (só `cliente` ou `lojista`) e o formato do e-mail **no servidor**.
- Use `api.post(...)` de `/js/api.js` e `setSession(token, user)` de `/js/auth-state.js`.
- Outros módulos redirecionam para `/auth/login.html?next=<página>`. Se puder, volte para `next` após o login.

## Mocks e integração
Você não depende de ninguém. Os módulos 4, 5, 6 e 7 dependem de você: **entregue o login funcionando primeiro** (use o usuário `cliente@exemplo.com` / `123456` do seed para testar rotas protegidas enquanto isso).

## Desafio extra (opcional)
- [ ] Botão de mostrar/ocultar senha e indicador de força da senha.

## Antes de abrir o Pull Request
- [ ] Editei apenas a pasta do meu módulo
- [ ] Segui o contrato de API e os formatos de dados do `ARCHITECTURE.md`
- [ ] Usei tokens e componentes do `DESIGN.md`
- [ ] Tem estados de carregando, vazio e erro
- [ ] Testei em 360 px e em 1280 px
- [ ] Atualizei o status no `MODULES.md`

**Material de apoio:** `PRD.md` (RF-01) · `MODULES.md` · `CONTRIBUTING.md` · exemplo funcionando em `/exemplo/`
