# [Geral] Regras, contratos e avisos da turma

**Fixe esta Issue.** Aqui a turma combina tudo que afeta mais de um módulo.

## Leia antes de começar
- [ ] `PRD.md`: o que estamos construindo
- [ ] `MODULES.md`: o meu módulo
- [ ] `ARCHITECTURE.md`: pastas, banco, contrato de API e formatos de dados
- [ ] `DESIGN.md`: identidade visual
- [ ] `CONTRIBUTING.md`: Git, branches e Pull Requests

## Rodando o projeto
```bash
git clone <url-do-repositorio>
cd mercadinho-do-bairro
cp .env.example .env
npm install
npm run seed
npm run dev     # http://localhost:3000  (veja o exemplo em /exemplo/)
```
Logins de teste (senha `123456`): `logista@exemplo.com` (lojista) · `cliente@exemplo.com` (cliente)

## Regras de ouro
1. Edite **só a pasta do seu módulo**.
2. Arquivos do núcleo (🔒) só o instrutor altera: abra uma Issue.
3. Respeite o contrato de API e os formatos de dados.
4. Dinheiro sempre em **centavos**.
5. Nunca faça push direto na `main`, nunca use `git push --force`.
6. Travou por mais de 20 minutos? Peça ajuda aqui.

## Combinados entre módulos
Use os comentários desta Issue para combinar o que um módulo oferece a outro. Registre cada combinado em uma linha:

| Quem oferece | Quem usa | O que | Arquivo / função | Status |
|---|---|---|---|---|
| Módulo 7 | Módulo 3 | Estrelas, botão favoritar e formulário de avaliação | `public/avaliacoes/estrelas.js` (`starsHTML`), `botao-favorito.js` (`mountFavoriteButton`), `form-avaliacao.js` (`mountReviewForm`) | ⬜ |
| Módulo 3 | Módulo 4 | Botão "Adicionar" chama `POST /api/cart` e dispara `cart:updated` | `public/produto/produto.html` | ⬜ |
| Módulo 4 | Módulo 5 | `GET /api/cart` alimenta o resumo do checkout | formato de item do carrinho | ⬜ |
| Módulo 8 | Todos | Header com contador do carrinho (evento `cart:updated`) | `public/componentes/header.js` | ✅ versão inicial |

## Se o contrato precisar mudar
Comente aqui **antes** de mudar, marque os módulos afetados e espere o ok do instrutor.
