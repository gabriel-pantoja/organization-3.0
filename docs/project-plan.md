# Organization — Planejamento do Projeto

## 1. Visão geral

Aplicação web para organizar contas a pagar: o que vence, quando, quanto, e o que já foi pago. Cada usuário vê apenas os próprios dados.

**Stack:** Angular 22 (o código ainda está no 19) · spartan-ng · Tailwind 4 · NestJS 12 · TypeORM · MySQL 8.4 (Docker)

## 2. Primeira versão (MVP)

- Cadastro, login e recuperação de senha com e-mail e senha
- Contas avulsas, fixas (mensais) e parceladas
- Cartão de crédito: lançado só como o total da fatura, numa conta comum
- Marcar e desmarcar como paga
- Categorias
- Resumo do mês: total a pagar, pago e atrasado
- Lembretes de vencimento por e-mail e dentro do app

**Fora do MVP:** receitas e saldo, compras detalhadas do cartão, contas compartilhadas, login com Google.

## 3. Regras de negócio

- Uma conta tem descrição, valor, vencimento, categoria (opcional) e situação.
- Situação gravada: pendente ou paga (com data do pagamento). **Atrasada** não é gravada: é uma conta pendente com vencimento anterior a hoje.
- **Fixa:** gera uma conta por mês. O valor de um mês pode ser ajustado sem alterar os outros (ex.: luz).
- **Parcelada:** gera N contas numeradas (3/12). A soma das parcelas é igual ao total.
- Vencimento em dia que o mês não tem (31 em fevereiro) cai no último dia do mês.

## 4. Decisões técnicas

- Sessão com access token e refresh token (com rotação) em cookies `httpOnly`.
- Limite de requisições nas rotas de autenticação.
- Endpoints documentados com Swagger/OpenAPI.

## 5. Propostas a confirmar

Definidas como ponto de partida; revisar antes da fase indicada.

| Proposta | Fase |
|---|---|
| Categorias são de cada usuário, com um conjunto inicial | 03 |
| Excluir fixa ou parcelada preserva as contas já pagas | 04 |
| Lembretes 3 dias antes e no dia do vencimento | 06 |
| E-mail em desenvolvimento via Mailpit no Docker | 02 |

## 6. Fases

### Fase 01 — Fundação
- [x] Projetos Angular e NestJS criados
- [x] MySQL no Docker Compose, com o banco `organization`
- [ ] Repositório git único na raiz com `main` e `dev` (criado, falta o primeiro commit)
- [ ] API lê o `.env` e valida as variáveis
- [ ] Prefixo `/api` nas rotas da API
- [ ] Banco separado para testes (`organization_test`)
- [ ] TypeORM conectado, com migrations
- [ ] Swagger, `class-validator` e `class-transformer` na API
- [ ] Atualizar o front para o Angular 22, uma versão por vez (`ng update`)
- [ ] Instalar Tailwind 4 e spartan-ng e aplicar os [tokens do design system](design-system/tokens.md)
- [ ] Revisar `organization-front/CLAUDE.md`, as regras do Angular e a skill para o 22, incluindo a escolha do executor de testes
- [ ] Lint no front
- [ ] Front chama a API em desenvolvimento (proxy e `provideHttpClient`)
- [ ] Estrutura `core/`, `shared/` e `features/` no front, sem a tela de exemplo do Angular

### Fase 02 — Usuários
Cadastro, login, logout, recuperação de senha (inclui o serviço de e-mail) e rotas protegidas na API e no front.

### Fase 03 — Contas avulsas e categorias
Criar, listar, editar, excluir e marcar como paga. Filtro por mês, situação e categoria.

### Fase 04 — Contas fixas e parceladas
Geração das ocorrências e edição de uma ou das próximas.

### Fase 05 — Resumo do mês
Painel com totais a pagar, pago e atrasado, e próximos vencimentos.

### Fase 06 — Lembretes
Rotina diária que envia e-mail e cria aviso no app, sem repetir o mesmo lembrete.

### Fase 07 — Finalização
Responsividade, testes dos fluxos principais e deploy (a definir).
