# CLAUDE.md

Contexto global do Organization. Aqui fica o que vale para o projeto inteiro; o que é específico de uma aplicação fica no `CLAUDE.md` dela:

| Arquivo | Conteúdo |
|---|---|
| `CLAUDE.md` (este) | Produto, estrutura, convenções e processo |
| [organization-api/CLAUDE.md](organization-api/CLAUDE.md) | Especificação técnica da API |
| [organization-front/CLAUDE.md](organization-front/CLAUDE.md) | Especificação técnica do front |
| `.claude/rules/` | Regras da API e do front, carregadas conforme o arquivo editado |
| `.claude/skills/` | Guias genéricos de NestJS, TypeORM e Angular |
| `.mcp.json` | Servidor MCP do Angular CLI |
| [docs/project-plan.md](docs/project-plan.md) | Escopo, regras de negócio e fases |
| [docs/api-endpoints.md](docs/api-endpoints.md) | Endpoints da API e para que serve cada um |
| [docs/database.md](docs/database.md) | Banco de dados: tabelas, migrations, seeds e script SQL |
| [docs/pagination.md](docs/pagination.md) | Padrão das listas paginadas, na API e no front |
| [docs/design-system/](docs/design-system/README.md) | Cores, fonte, componentes, padrões e telas |
| [docs/diagrams/software-arch.mermaid](docs/diagrams/software-arch.mermaid) | Arquitetura |

## Visão geral

Organization é uma aplicação web para uma pessoa organizar suas contas a pagar (dívidas). Cada usuário se cadastra e vê apenas os próprios dados.

## Estrutura

Monorepo com um único repositório git na raiz:

- `organization-api/` — API REST (NestJS)
- `organization-front/` — SPA (Angular)
- `docs/` — planejamento e diagramas
- `docker-compose.yml` — infraestrutura local (MySQL)

## Ambiente

Só a infraestrutura roda no Docker. API e front rodam direto na máquina.

**"Subir o ambiente"** significa subir apenas a infraestrutura, na raiz:

```bash
docker compose up -d --wait
docker compose ps   # db e mailpit devem estar "healthy"
```

Servidores da API e do front só são iniciados quando o usuário pedir explicitamente ("rode o projeto", "suba o servidor"). Comandos que não terminam (servidor, watch) rodam em segundo plano.

O MySQL atende em `127.0.0.1:3307` (a 3306 está ocupada na máquina). O Mailpit recebe os e-mails em `127.0.0.1:1025` e os mostra em <http://localhost:8025>. Credenciais no `.env` da raiz, nunca commitado; modelo em `.env.example`. Valores com espaços ou `< > | &` vão entre aspas, porque o arquivo é lido pelo Compose e também será lido pela API (Fase 09).

## Convenções

- Código (classes, tabelas, rotas) em inglês; textos da interface e documentação em português do Brasil.
- Valores em dinheiro são inteiros em centavos, do banco até a tela. A formatação em reais acontece só na exibição.
- Vencimentos são datas sem hora (`AAAA-MM-DD`). "Hoje" é calculado em `America/Sao_Paulo`.
- Um usuário nunca acessa dados de outro.
- Tudo que for implementado no front tem animação discreta: decida já no planejamento como entra, sai e responde à interação. Ver [movimento](docs/design-system/movimento.md).

## Precedência

As skills são genéricas. Quando divergirem, valem os `CLAUDE.md` e as regras do projeto. Em especial:

- O banco é MySQL, não PostgreSQL.
- Os testes usam Vitest (`vi.*`), não Jest.
- `synchronize` fica sempre desligado, inclusive em desenvolvimento.
- Services lançam exceções de domínio, não exceções HTTP.
- Não há `AGENTS.md`; use os arquivos em `rules/` de cada skill.

## Ordem de desenvolvimento

Primeiro todo o front (fases 01 a 08, com dados simulados), depois toda a API (09 a 16) e por fim a integração e a entrega (17 a 26). Não misture trabalho de front e de API na mesma tarefa antes da fase 17. Detalhes no [plano](docs/project-plan.md).

## Princípios

- **Responsabilidade única:** cada módulo, serviço e função tem um foco claro. Se um módulo passar a cuidar de lógica ou entidade de outro domínio, extraia na hora.
- **TypeScript estrito** em todas as camadas.
- **Testes em pirâmide:** unitários, integração e e2e.
- Legibilidade e manutenção acima de esperteza.

## Definição de pronto

Uma mudança só está concluída quando, nas aplicações afetadas:

1. Os testes relacionados passam durante o desenvolvimento.
2. A suíte completa passa antes de encerrar.
3. A checagem de tipos sai com código 0. Erro de compilação não fica para depois.
4. O lint passa (onde houver).
5. O build funciona.
6. No front, o que foi criado ou alterado está animado conforme o [movimento](docs/design-system/movimento.md).

Os comandos de cada item estão no `CLAUDE.md` de cada aplicação.

## Git

- Branches longas: `main` (estável) e `dev` (integração). Nunca commitar direto na `main` (exceção: o commit inicial).
- `feature/*`, `bugfix/*`, `hotfix/*`, `docs/*` saem da `dev` e voltam para ela.
- Commits curtos, explicando o porquê.

## Limites de escopo

- Uma feature, correção ou refatoração por vez.
- Não misturar mudança cosmética com mudança funcional.
- O que surgir fora do escopo vira tarefa separada.

## Antes de implementar

Vale para a API e para o front. Antes de escrever ou alterar código:

1. **Regras:** leia os arquivos de `.claude/rules/` cujo `paths` cobre o que vai ser criado ou alterado. Eles só carregam sozinhos quando o arquivo é aberto ou editado pelas ferramentas de edição, não por script no terminal. Para arquivo novo, leia antes de criar.
2. **Skills:** abra os arquivos de referência que tratam do assunto, não só o índice.

   | Aplicação | Skills | Arquivos | Também |
   |---|---|---|---|
   | API | `nestjs-best-practices`, `typeorm` | `rules/` de cada uma | |
   | Front | `angular-developer` | `references/` | MCP do Angular CLI (`get_best_practices`) |

3. **Documentação da biblioteca:** confira a versão no `package.json` e consulte o MCP **context7**. Se a documentação não corresponder à versão instalada, avise antes de continuar. Dispensável para operações triviais já usadas no projeto.

Edite o código com as ferramentas de edição, não por script. Ao encerrar, diga o que foi consultado e o que não foi.
