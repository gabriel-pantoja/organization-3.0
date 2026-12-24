# CLAUDE.md — API

Especificação técnica da API do Organization. O contexto geral (produto, convenções, definição de pronto, git) está no [CLAUDE.md da raiz](../CLAUDE.md).

## Stack

| Item | Escolha |
|---|---|
| Runtime | Node.js 24 |
| Framework | NestJS 12 sobre Express, ESM |
| Linguagem | TypeScript 6 |
| Banco | MySQL 8.4 |
| ORM | TypeORM 1.x (ainda não instalado) |
| Documentação da API | `@nestjs/swagger` (ainda não instalado) |
| Testes | Vitest 4 e Supertest |
| Lint e formatação | oxlint e Prettier |

## Ambiente

A API roda na máquina; só o banco roda no Docker. Antes de rodar testes com banco ou o servidor, suba o banco **na raiz do repositório** e confirme que responde:

```bash
docker compose up -d --wait
docker compose exec db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -h127.0.0.1 -u"$MYSQL_USER" "$MYSQL_DATABASE" -e "SELECT 1"'
```

O servidor só é iniciado quando o usuário pedir explicitamente.

## Comandos

Rodar dentro de `organization-api/`:

```bash
npm run start:dev      # servidor com recarga (porta 3000), em segundo plano
npm run build          # compila para dist/
npm run start:prod     # roda o build

npm test               # testes unitários e de integração
npm run test:watch     # em modo watch, em segundo plano
npm run test:cov       # cobertura
npm run test:e2e       # testes e2e

npx tsc --noEmit       # checagem de tipos
npm run lint           # oxlint (não corrige sozinho)
npm run format         # Prettier
```

Verificar o servidor: `curl http://localhost:3000` (hoje responde `Hello World!`).

Durante o desenvolvimento, rode só o arquivo afetado (`npm test -- caminho/arquivo.spec.ts`). Antes de encerrar, rode a suíte completa.

## Testes

O sufixo diz o que o teste faz, não onde está o código:

| Sufixo | Tipo | Banco / E/S externa | Local |
|---|---|---|---|
| `*.spec.ts` | Unitário: lógica pura, colaboradores simulados | Proibido | Ao lado do código |
| `*.integration-spec.ts` | Integração: banco, repositórios e módulos reais | Obrigatório | Ao lado do código |
| `*.e2e-spec.ts` | Ponta a ponta: ciclo HTTP com Supertest | Obrigatório | `test/` |

- Quem abre conexão com o banco é `*.integration-spec.ts`, nunca `*.spec.ts`.
- Quem sobe a aplicação inteira e faz chamadas HTTP é `*.e2e-spec.ts`.
- Não crie outros sufixos sem ajustar a configuração do Vitest.
- Os arquivos de teste rodam um de cada vez (`fileParallelism: false`), porque compartilham o banco.

Como escrever: [nestjs-testing.md](../.claude/rules/nestjs-testing.md). Leia antes de criar ou alterar um teste.

## Arquitetura

- Um módulo por domínio (ex.: `UsersModule`, `AuthModule`, `BillsModule`, `CategoriesModule`), registrado no `AppModule`.
- Controllers tratam HTTP; services concentram as regras de negócio; repositórios acessam o banco.
- Um módulo usa outro pelo service exportado, não pelo repositório dele.

## Convenções de código

- ESM com `nodenext`: imports relativos terminam em `.js`.
- `strict` ligado; `strictPropertyInitialization` desligado.
- `emitDecoratorMetadata` e `experimentalDecorators` ligados (injeção de dependência do NestJS).
- oxlint: `no-explicit-any` liberado; `no-floating-promises` é erro.
- Prettier: aspas simples e vírgula final.

## API REST

Endpoints seguem REST: recursos no plural, métodos e status corretos. Detalhes em [rest-api.md](../.claude/rules/rest-api.md) e [nestjs-controllers.md](../.claude/rules/nestjs-controllers.md). Todo endpoint é documentado com Swagger. Leia antes de criar ou alterar um controller.

## Banco de dados

- O schema só muda por migration; `synchronize` fica desligado.
- Relações em entidades usam `Relation<T>`, para evitar dependência circular em ESM.
- Dinheiro: coluna inteira em centavos. Vencimento: coluna `DATE`.
- Toda consulta de dados do usuário filtra pelo usuário autenticado.

## Autenticação

Access token e refresh token em cookies `httpOnly`, com rotação do refresh. Toda rota é protegida por padrão; as públicas usam `@Public()`. Detalhes em [auth-jwt.md](../.claude/rules/auth-jwt.md).

## Assets de build

O `nest build` só emite arquivos TypeScript. Template de e-mail, JSON e outros arquivos usados em execução precisam ser declarados em `compilerOptions.assets` no `nest-cli.json` (com `watchAssets: true`). Sem isso, a falha só aparece depois do build.

## Pendências da Fundação (Fase 01)

Ainda não existem; não assuma que funcionam:

- Leitura e validação do `.env` da raiz pela API e pelos testes
- Prefixo global `/api` nas rotas (o front usa esse caminho)
- TypeORM, configuração de conexão e comandos de migration
- Banco separado para testes (`organization_test`)
- Swagger, `class-validator` e `class-transformer`
