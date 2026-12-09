# 🧺 Mercadinho do Bairro

> O que o seu bairro tem de bom, em um só lugar.

Marketplace local onde **pequenos comerciantes do bairro** cadastram produtos e **moradores** fazem pedidos, sem depender de grandes plataformas.
Projeto colaborativo do curso de Desenvolvimento Web: **8 módulos, 8 alunos, 1 plataforma**.

![Mercadinho do Bairro: catálogo de produtos com header, cards e carrinho](docs/img/exemplo.png)

<p align="center">
  <img src="docs/img/home.png" alt="Página inicial do Mercadinho do Bairro" width="720">
</p>

> 📸 As imagens mostram o esqueleto inicial, com o módulo de exemplo carregando produtos do banco. À medida que os módulos forem entregues, os prints serão atualizados.

## Sobre o projeto
**O problema:** pequenos comerciantes não têm presença online e perdem vendas; moradores não sabem o que há disponível perto de casa; os grandes marketplaces cobram taxas altas.

**A solução:** uma plataforma simples em que o lojista gerencia produtos e pedidos, e o cliente encontra, avalia e compra produtos do bairro pelo celular.

**Para quem:**
- **Dona Rita, lojista:** quer cadastrar produtos rápido, controlar estoque e ver os pedidos do dia.
- **Marcos, morador:** quer encomendar produtos do bairro pelo celular, ver avaliações e repetir pedidos.

**Fluxo principal**
```
Visitante → Home → Catálogo → Produto → Carrinho → (Login) → Checkout → Pedido confirmado
Lojista   → Login → Painel → Cadastrar/editar produtos → Ver pedidos recebidos
```

**Fora do escopo (v1):** pagamento real (o checkout é simulado), frete e rastreamento, chat, app mobile nativo e painel administrativo.

## Tecnologias
| Camada | Tecnologia |
|---|---|
| Backend | Node.js + Express |
| Banco de dados | SQLite (`better-sqlite3`), um arquivo só |
| Autenticação | JWT + `bcryptjs` |
| Frontend | HTML, CSS e JavaScript (ES Modules), sem build |
| Estilo | Design system próprio (`tokens.css`, `base.css`, `components.css`) |

## Os 8 módulos
| # | Módulo | O que entrega | Status |
|---|---|---|---|
| 1 | Autenticação | Cadastro, login, logout e perfil | ⬜ A fazer |
| 2 | Catálogo | Listar, buscar e filtrar produtos | ⬜ A fazer |
| 3 | Página do produto | Detalhes, estoque e botão adicionar | ⬜ A fazer |
| 4 | Carrinho | Itens, quantidades e total | ⬜ A fazer |
| 5 | Checkout e pedidos | Endereço, pagamento simulado e histórico | ⬜ A fazer |
| 6 | Painel do lojista | Produtos e pedidos recebidos | ⬜ A fazer |
| 7 | Avaliações e favoritos | Notas, comentários e favoritos | ⬜ A fazer |
| 8 | Home e navegação | Home, categorias e destaques | ⬜ A fazer |

Detalhes, responsáveis e dependências estão no [`MODULES.md`](MODULES.md).

## Comece por aqui
1. Leia o [`PRD.md`](PRD.md) para entender o produto.
2. Leia o [`MODULES.md`](MODULES.md) e encontre o seu módulo.
3. Leia o [`CONTRIBUTING.md`](CONTRIBUTING.md) para saber como trabalhar com Git.
4. Consulte o [`ARCHITECTURE.md`](ARCHITECTURE.md) (estrutura, banco, API) e o [`DESIGN.md`](DESIGN.md) (identidade visual).
5. Leia o [Guia do Aluno (PDF)](docs/GUIA-DO-ALUNO.pdf) para o passo a passo do dia a dia.

## Rodando o projeto
Requisitos: **Node.js 22 ou mais novo** e **Git**.

```bash
git clone https://github.com/maxpowernet/mercadinho_do_bairro.git
cd mercadinho_do_bairro
cp .env.example .env     # no PowerShell: Copy-Item .env.example .env
npm install
npm run seed             # cria o banco com dados de exemplo
npm run dev              # http://localhost:3000
```

Logins de teste (senha `123456`): `logista@exemplo.com` (lojista) e `cliente@exemplo.com` (cliente).

> **`npm install` pedindo Visual Studio / erro `gyp`?** Confirme que o arquivo `.npmrc` existe na pasta (ele já vem no repositório) e rode de novo.

## O que já vem pronto
- Servidor Express que **carrega os módulos sozinho** (`server/modules/*/routes.js`)
- Banco SQLite com todas as tabelas + `npm run seed` com 14 produtos, avaliações e 1 pedido
- Autenticação por JWT (`requireAuth`, `requireRole`) e helpers (`api.js`, `ui.js`, `auth-state.js`)
- Design system (`tokens.css`, `components.css`), header e footer responsivos
- **Módulo de exemplo funcionando:** abra <http://localhost:3000/exemplo/> e leia `server/modules/exemplo/` e `public/exemplo/`

## Issues e organização
As Issues de cada módulo estão em [`ISSUES.md`](ISSUES.md) (para colar) e em `.github/issues/`. O instrutor encontra o passo a passo de configuração em [`docs/INSTRUTOR.md`](docs/INSTRUTOR.md).

## Documentos
| Arquivo | Para que serve |
|---|---|
| `PRD.md` | O que estamos construindo e por quê |
| `ARCHITECTURE.md` | Stack, pastas, banco de dados, contratos de API |
| `DESIGN.md` | Identidade visual e componentes |
| `CONTRIBUTING.md` | Fluxo de Git, commits e Pull Requests |
| `MODULES.md` | Os 8 módulos, donos, dependências e status |

## Publicar no Railway
1. Conecte o repositório em <https://railway.com/new> (o `npm start` já cuida de tudo).
2. Em **Volumes**, crie um volume com *Mount path* `/app/data` (é onde fica o banco SQLite; sem ele os dados somem a cada deploy).
3. Em **Variables**, defina `JWT_SECRET` com um texto longo e aleatório. Não defina `PORT`.
4. Em **Settings → Networking**, clique em *Generate Domain*.

No primeiro deploy o banco está vazio, então o `npm start` carrega os dados de exemplo automaticamente (só uma vez). Os deploys seguintes mantêm os dados do volume.
