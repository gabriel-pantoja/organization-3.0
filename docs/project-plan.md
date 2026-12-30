# Organization — Planejamento do Projeto

## Onde estamos

- **Fase atual:** 25A — Responsividade e acessibilidade (telas de acesso e menu)
- **Próximo passo:** conferir a 25A no navegador (360, 768 e 1280 px; claro e escuro; teclado; zoom de 200%), depois começar a 25B. As fases 21, 22 e 23 foram feitas juntas

Atualize este bloco e as caixas da fase ao concluir cada tarefa.

## 1. Visão geral

Aplicação web para organizar contas a pagar: o que vence, quando, quanto, e o que já foi pago. Cada usuário vê apenas os próprios dados.

**Stack:** Angular 22 · spartan-ng · Tailwind 4 · NestJS 12 · TypeORM · MySQL 8.4 (Docker)

## 2. Primeira versão (MVP)

- Cadastro, login e recuperação de senha com e-mail e senha
- Contas avulsas
- Cartão de crédito: lançado só como o total da fatura, numa conta comum
- Marcar e desmarcar como paga
- Categorias
- Meu perfil: alterar nome, sobrenome e senha
- Resumo do mês: total a pagar, pago e atrasado

**Em aberto, sem fase definida:** contas fixas (mensais), contas parceladas e lembretes de vencimento (e-mail e app).

**Fora do MVP:** receitas e saldo, compras detalhadas do cartão, contas compartilhadas, login com Google.

## 3. Regras de negócio

- Uma conta tem descrição, valor, vencimento, categoria (opcional) e situação.
- Situação gravada: pendente ou paga (com data, hora, forma de pagamento — PIX, boleto ou TED — e banco, todos obrigatórios; a data não pode ser futura). **Atrasada** não é gravada: é uma conta pendente com vencimento anterior a hoje.
- **Fixa** (em aberto): gera uma conta por mês. O valor de um mês pode ser ajustado sem alterar os outros (ex.: luz).
- **Parcelada** (em aberto): gera N contas numeradas (3/12). A soma das parcelas é igual ao total.
- Vencimento em dia que o mês não tem (31 em fevereiro) cai no último dia do mês.

### Criação de conta

1. A pessoa informa nome, sobrenome e e-mail. A tela não pede senha.
2. A API cria o usuário, ainda sem senha, e **ela mesma envia o e-mail** com um link para definir a senha.
3. O link abre a tela **Nova senha**, onde a pessoa cria a senha.
4. Só depois disso é possível entrar.

O link para definir a senha **vale 24 horas** e funciona **uma única vez**. Cadastrar um e-mail que já tem conta **não cria outra**: a API responde 409 e a tela avisa que o e-mail já está cadastrado.

O link é `/new-password?token=…`, e o token é um JWT com o id do usuário em `sub`, mais `jti` e `exp`. O front decodifica o token só para decidir se abre a tela. **A API nunca recebe o id do front:** recebe o token e a senha, confere assinatura e validade e tira o id do próprio token.

### Recuperação de senha

1. Na tela Entrar, "Esqueci a senha" abre um **modal** (não é uma tela separada), onde a pessoa escreve o e-mail.
2. A API envia para esse e-mail um link para cadastrar uma senha nova.
3. O link abre a tela **Nova senha**.

A resposta do modal é a mesma, exista ou não uma conta com o e-mail.

## 4. Decisões técnicas

- Sessão com access token e refresh token (com rotação) em cookies `httpOnly`.
- Limite de requisições nas rotas de autenticação.
- Endpoints documentados com Swagger/OpenAPI.

### Bibliotecas instaladas

Principais, na versão instalada em 25/12/2026. A lista completa está no `package.json` de cada aplicação.

| Aplicação | Uso | Biblioteca |
|---|---|---|
| API | Framework | `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express` 12.7 |
| API | Configuração e validação | `@nestjs/config` 12.1, `class-validator` 0.15, `class-transformer` 0.5 |
| API | Banco | `@nestjs/typeorm` 12.0, `typeorm` 1.1, `mysql2` 3.27 |
| API | Documentação | `@nestjs/swagger` 12.2 |
| API | Token e senha | `@nestjs/jwt` 12.0, `argon2` 0.45 |
| API | Testes e qualidade | `vitest` 4.1, `supertest` 7.3, `oxlint` 1.99, `prettier` 3.10 |
| Front | Framework | Angular 22.3, `@angular/cdk` 22.3, `rxjs` 7.8 |
| Front | Interface | `tailwindcss` 4.3, `@spartan-ng/brain` 1.11, `@ng-icons/lucide` 36.2, Geist 5.3 |
| Front | Gráficos | `@tanstack/charts` e `@tanstack/angular-charts` 0.16 |
| Front | Testes e qualidade | `vitest` 5.1, `eslint` 9.39, `angular-eslint` 22.9, `prettier` 3.10 |

## 5. Propostas a confirmar

Definidas como ponto de partida; revisar antes da fase indicada.

| Proposta | Fase |
|---|---|
| Senha com no mínimo 8 caracteres (a tela já exige) | 10 |

## 6. Ordem de desenvolvimento

Primeiro todo o front, depois toda a API e por fim a integração. Uma fase não mistura trabalho de front e de API; os dois só se encontram a partir da fase 17.

Cada fase é pequena: quando for de tela, desenvolve só aquela tela. Se uma fase juntar mais de uma tela ou funcionalidade, quebre antes de começar.

| Bloco | Fases | O que muda |
|---|---|---|
| A. Front | 01 a 08 | Só `organization-front/`, com dados simulados |
| B. API | 09 a 16 | Só `organization-api/` |
| C. Integração e entrega | 17 a 26 | Os dois |

### Regras do bloco A

- Os dados simulados ficam **dentro dos services** (`core/services/`). As telas não sabem se o dado é simulado, e na integração muda o service, não a tela.
- Cada fase define os modelos de dados que usa (`core/interfaces/` e `core/enums/`), com dinheiro em centavos e datas `AAAA-MM-DD`. Eles são o contrato que a API segue no bloco B.
- Se a API precisar de um formato diferente, o modelo do front é atualizado na integração.

## 7. Fases

### Bloco A — Front

#### Fase 01 — Fundação do front
- [x] Projetos Angular e NestJS criados
- [x] MySQL no Docker Compose, com o banco `organization`
- [x] Repositório git único na raiz com `main` e `dev`
- [x] Atualizar o front para o Angular 22, uma versão por vez (`ng update`)
- [x] Instalar Tailwind 4 e spartan-ng e aplicar os [tokens do design system](design-system/tokens.md)
- [x] Revisar `organization-front/CLAUDE.md`, as regras do Angular e a skill para o 22, incluindo a escolha do executor de testes
- [x] Lint no front
- [x] Proxy de desenvolvimento para a API e `provideHttpClient`
- [x] Estrutura `core/`, `shared/` e `modules/` no front, sem a tela de exemplo do Angular

#### Fase 02 — Telas de acesso
- [x] Entrar (tela de login)
- [x] Criar conta
- [x] Recuperar senha ([modal](#recuperação-de-senha) na tela Entrar)
- [x] Nova senha
- [x] Sessão simulada (inclui a chamada do login) e proteção das rotas

#### Fase 03 — Layout e menu
- [x] Menu lateral no computador e barra inferior no celular, com saída
- [x] Seletor de tema

#### Fase 04 — Cadastrar débito
- [x] Tela Cadastrar débito, também usada para editar

#### Fase 05 — Lista de contas
- [x] Lista de contas do mês, com editar, excluir e marcar como paga
- [x] Filtros por mês, situação e categoria

#### Fase 06 — Meu perfil
- [x] [Meu perfil](design-system/telas.md#meu-perfil): alterar nome, sobrenome e senha, aberto pelo avatar (dados simulados)

#### Fase 07 — Categorias
- [x] Tela Categorias: listar, criar, renomear e excluir

#### Fase 08 — Dashboard
Tela **Home**, a primeira depois do login. Veja a [tela](design-system/telas.md#home-dashboard).

- [x] Indicadores do mês: total, pago, a vencer e atrasado
- [x] Gráficos: situação do mês e últimos 6 meses
- [x] Contas atrasadas e próximos vencimentos

### Bloco B — API

#### Fase 09 — Fundação da API
- [x] API lê o `.env` e valida as variáveis
- [x] Prefixo `/api` nas rotas da API
- [x] Banco separado para testes (`organization_test`)
- [x] TypeORM conectado, com migrations
- [x] Swagger, `class-validator` e `class-transformer`

#### Fase 10 — Cadastro e definição de senha
Siga o fluxo de [criação de conta](#criação-de-conta).

- [x] Cadastro com nome, sobrenome e e-mail, sem senha; e-mail já cadastrado responde 409
- [x] Endpoint que recebe o token do link e a senha nova (o id sai do token verificado, nunca do corpo); senha com no mínimo 8 caracteres

O envio do e-mail foi para o [backlog](#8-backlog). Enquanto isso, o link aparece no log da API em desenvolvimento.

#### Fase 11 — Login e sessão
- [x] Login, logout e renovação da sessão
- [x] Login recusado enquanto a senha não for definida
- [x] Endpoint que devolve o usuário da sessão (`GET /api/auth/me`)
- [x] Rotas protegidas e limite de requisições na autenticação

#### Fase 12 — Recuperação de senha
- [x] Endpoint de [recuperação de senha](#recuperação-de-senha), que recebe o e-mail e gera o link

O envio por e-mail segue no [backlog](#8-backlog).

#### Fase 13 — Perfil
- [x] `PATCH /api/users/me`: altera só nome e sobrenome do usuário da sessão (o id sai da sessão, nunca do corpo)
- [x] `PATCH /api/users/me/password`: altera só a senha, recebendo a atual e a nova (mínimo de 8 caracteres); senha atual errada responde 400

#### Fase 14 — Contas avulsas
- [x] Criar, listar, editar, excluir e marcar como paga
- [x] Filtro por mês e situação

#### Fase 15 — Categorias
- [x] Categorias de cada usuário, com o conjunto inicial (Moradia, Alimentação, Transporte, Saúde, Lazer e Outros) e nome sem repetição
- [x] Excluir uma categoria deixa as contas dela sem categoria
- [x] Categoria na conta e no filtro

#### Fase 16 — Resumo do mês
- [x] Totais do mês, histórico de 6 meses, atrasadas e próximos vencimentos

### Bloco C — Integração e entrega

Cada fase de integração troca os dados simulados de uma tela por chamadas à API e testa o fluxo de ponta a ponta.

#### Fase 17 — Integração: criar conta e nova senha
- [x] Tela Criar conta envia nome, sobrenome e e-mail e avisa para conferir o e-mail, ou que o e-mail já está cadastrado
- [x] Link do e-mail abre a tela Nova senha no front, que envia o token e a senha para a API

O e-mail ainda não é enviado e o fluxo não foi testado de ponta a ponta: os dois estão no [backlog](#8-backlog).

#### Fase 18 — Integração: login e sessão
- [x] `SessionService` chama login, logout e `GET /api/auth/me`; sai a conta de teste
- [x] Guards aguardam a resposta de `me` ao recarregar a página
- [x] Resposta 401 renova a sessão (`/api/auth/refresh`) ou volta para o login

#### Fase 19 — Integração: recuperação de senha
- [x] Modal envia o e-mail para a API

O e-mail ainda não é enviado e o fluxo não foi testado de ponta a ponta: os dois estão no [backlog](#8-backlog).

#### Fase 20 — Integração: meu perfil
- [x] `SessionService.updateProfile` chama `PATCH /api/users/me` (dados do perfil)
- [x] `SessionService.changePassword` chama `PATCH /api/users/me/password` (só a senha, pelo modal)

#### Fase 21 — Integração: cadastrar débito
- [x] `BillsService` cria, busca e edita pela API

#### Fase 22 — Integração: lista de contas
- [x] `BillsService` lista, exclui e marca como paga pela API

#### Fase 23 — Integração: categorias
- [x] `CategoriesService` usa a API

#### Fase 24 — Integração: dashboard
- [x] Dashboard carrega o resumo pela API (`SummaryService`, `GET /api/summary`)

#### Fase 25A — Responsividade e acessibilidade: acesso e menu
- [x] Ajustes globais: anel de foco com o token inteiro, movimento reduzido, diálogos que rolam, botão de fechar com 44 px no celular, barra inferior sem cobrir o foco
- [x] Atalho "Ir para o conteúdo" e conteúdo com largura máxima de 1200 px
- [ ] Telas de acesso e menu conferidas no navegador, com a [lista de acessibilidade](design-system/acessibilidade.md)

#### Fase 25B — Responsividade e acessibilidade: telas internas
- [ ] Dashboard, Contas, Cadastrar débito, Categorias e Meu perfil revisados no celular e no computador
- [ ] [Lista de acessibilidade](design-system/acessibilidade.md) conferida nas telas internas

#### Fase 26 — Deploy
- [ ] Publicar a aplicação (a definir)

## 8. Backlog

Ideias e pendências que surgirem fora do escopo da tarefa do momento. Cada item vira uma tarefa separada; ao entrar numa fase, sai daqui.

- [ ] Enviar por e-mail o link para definir a senha, no lugar do log (`PasswordLinkSender`), com biblioteca de envio e, em desenvolvimento, Mailpit no Docker (proposta). As fases 17 e 19 dependem disso para o fluxo completo. Ao fazer, o envio não pode atrasar nem falhar a resposta de `POST /api/auth/password-links`, para não revelar quais e-mails têm conta
- [ ] Testar o fluxo de ponta a ponta: criar conta, receber o e-mail, definir a senha e entrar; e o da recuperação: pedir o link, receber o e-mail, cadastrar a senha nova e entrar (depois do envio de e-mail)
- [ ] No deploy, configurar `trust proxy` na API: atrás de um proxy, todos chegam com o mesmo endereço e dividem o limite de requisições
- [ ] No deploy: limite de requisições em armazenamento compartilhado (se houver mais de uma instância), `poolSize` e TLS na conexão com o banco, e log em JSON ([auditoria](auditoria-api.md#para-o-deploy-fase-26))
