# CLAUDE.md — API

Especificação técnica da API do Organization. O contexto geral (produto, convenções, definição de pronto, git) está no [CLAUDE.md da raiz](../CLAUDE.md).

## Stack

| Item | Escolha |
|---|---|
| Runtime | Node.js 24 |
| Framework | NestJS 12 sobre Express, ESM |
| Linguagem | TypeScript 6 |
| Banco | MySQL 8.4 |
| ORM | TypeORM 1.x (`mysql2`) |
| Documentação da API | `@nestjs/swagger`, em `/api/docs` (desligado em produção) |
| Configuração | `@nestjs/config`, validada com `class-validator` |
| Token e hash de senha | `@nestjs/jwt` e `argon2` (argon2id) |
| Testes | Vitest 4 e Supertest |
| Lint e formatação | oxlint e Prettier |

## Ambiente

A API roda na máquina; só o banco e o Mailpit (e-mails, em <http://localhost:8025>) rodam no Docker. Antes de rodar testes com banco ou o servidor, suba o banco **na raiz do repositório** e confirme que responde:

```bash
docker compose up -d --wait
docker compose exec db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -h127.0.0.1 -u"$MYSQL_USER" "$MYSQL_DATABASE" -e "SELECT 1"'
```

O servidor só é iniciado quando o usuário pedir explicitamente.

A API e a CLI de migrations leem o `.env` da raiz (modelo em `.env.example`). Toda variável nova entra em `src/core/config/env.validation.ts` e no `.env.example`; sem as obrigatórias, a API não sobe. `JWT_SECRET` (32 caracteres ou mais) assina os tokens; `APP_URL` é o endereço do front usado nos links. `MAIL_*` configura o SMTP (padrão: Mailpit); os templates de e-mail são arquivos `.hbs` na pasta `templates/` do módulo.

Os testes usam o banco `organization_test`, definido nos arquivos do Vitest. Ele é criado por `docker/mysql/init/` quando o volume é novo. Em um volume antigo, rode uma vez, na raiz:

```bash
docker compose exec db bash /docker-entrypoint-initdb.d/01-test-database.sh
```

## Comandos

Rodar dentro de `organization-api/`:

```bash
npm run start:dev      # aplica migrations e seed, e sobe o servidor com recarga (porta 3000), em segundo plano
npm run seed           # cria os dados fictícios que faltam (só em desenvolvimento)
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

Migrations (ficam em `src/database/migrations/`; os comandos, menos o `create`, fazem o build antes):

```bash
npm run migration:generate -- src/database/migrations/NomeDaMudanca   # a partir das entidades
npm run migration:create -- src/database/migrations/NomeDaMudanca     # vazia
npm run migration:run
npm run migration:revert
npm run migration:show
```

### Dados fictícios

Ficam em `src/database/seeds/`. O seed só roda com `NODE_ENV=development`, cria o que falta e não altera o que já existe. As contas são `ana.souza`, `bruno.lima`, `carla.mendes`, `diego.rocha` e `elisa.martins` (`@example.com`), com a senha `senha-teste-123`; a da Elisa não tem senha. Ana e Bruno também têm contas a pagar de exemplo. Entidade nova que precise de dados de exemplo ganha o seu seed aqui.

Verificar o servidor: `curl http://localhost:3000/api` (hoje responde `Hello World!`).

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

O mesmo desenho do front (`core/` e `modules/`), com o domínio dentro de cada módulo:

```
src/
├── main.ts, app.module.ts, app.setup.ts
├── core/                    # o que é global ou usado por vários módulos
│   ├── core.module.ts       # configuração, JWT, limite de requisições e guards globais
│   ├── config/              # leitura e validação do .env
│   ├── security/            # tokens de sessão, cookies e limites (constantes)
│   ├── guards/              # autenticação e limite de requisições
│   ├── decorators/          # @Public() e @CurrentUser()
│   ├── filters/             # erro de domínio → resposta HTTP
│   ├── errors/              # categorias de erro e sessão inválida
│   ├── openapi/             # formato de erro e respostas comuns do Swagger
│   ├── database/            # transação com nova tentativa e erros do MySQL
│   ├── dto/                 # transforms reutilizados nos DTOs
│   └── dates/               # "hoje" em America/Sao_Paulo
├── database/                # conexão, migrations e seeds
└── modules/<domínio>/       # um módulo por assunto: auth, users, bills, categories, summary, health
    ├── <domínio>.module.ts, controllers e services
    ├── dto/                 # entrada e resposta
    ├── entities/            # tabelas do módulo
    └── errors/              # erros de negócio do módulo
```

Crie só as pastas que o módulo usar. Testes ficam ao lado do código.

Transações usam `runInTransaction` (`core/database/`), e os erros no Swagger usam os decorators de `core/openapi/api-responses.ts`. Um teste de integração que carrega `User` precisa carregar também as entidades relacionadas a ele (`Bill`, `Category`, `RefreshToken`).

### Dependências

- **`core/` nunca importa de `modules/`.** Se o `core` precisar de algo de um módulo, essa parte é global: mova para o `core`.
- Um módulo usa outro pelo service exportado, não pelo repositório dele. Uma entidade pode referenciar a de outro módulo numa relação (`Bill` → `User`).
- O que mais de um módulo usar vai para `core/`. Não há `shared/`.
- Controllers tratam HTTP; services concentram as regras de negócio; repositórios acessam o banco.

### Erros

Todo erro de negócio estende uma categoria de `core/errors/domain.error.ts`: `InvalidInputError` (400), `UnauthorizedError` (401), `NotFoundError` (404) ou `ConflictError` (409). Um erro novo não exige mudar o filtro.

### Criar um módulo

Use `modules/bills/` como modelo.

1. `npx nest g module modules/<domínio>` e o mesmo para `controller` e `service`.
2. Crie `dto/`, `entities/` e `errors/` conforme precisar.
3. Registre a entidade em `TypeOrmModule.forFeature` do próprio módulo e gere a migration.
4. Inclua o módulo no `AppModule` (o comando faz isso).
5. Toda rota já nasce protegida; use `@Public()` só no que for aberto.
6. Inclua a entidade e a migration em `test/database.ts`.

A configuração global de HTTP (prefixo `/api`, `ValidationPipe`, filtro, cookies, Swagger) fica em `src/app.setup.ts`. Testes e2e chamam `setupApp(app)` para usar a mesma.

## Convenções de código

- ESM com `nodenext`: imports relativos terminam em `.js`.
- `strict` ligado; `strictPropertyInitialization` desligado.
- `emitDecoratorMetadata` e `experimentalDecorators` ligados (injeção de dependência do NestJS).
- oxlint: `no-explicit-any` liberado; `no-floating-promises` é erro.
- Prettier: aspas simples e vírgula final.

## API REST

Todo endpoint criado, alterado ou removido é registrado em [docs/api-endpoints.md](../docs/api-endpoints.md).

Endpoints seguem REST: recursos no plural, métodos e status corretos. Detalhes em [rest-api.md](../.claude/rules/rest-api.md) e [nestjs-controllers.md](../.claude/rules/nestjs-controllers.md). Todo endpoint é documentado com Swagger. Leia antes de criar ou alterar um controller.

## Banco de dados

Tabelas, migrations e seeds estão em [docs/database.md](../docs/database.md). Atualize-o a cada migration ou seed novo.

- O schema só muda por migration; `synchronize` fica desligado.
- **Toda mudança no banco reescreve [src/database/schema.sql](src/database/schema.sql)** na mesma tarefa, inclusive o registro da migration no `INSERT`. Passos em [docs/database.md](../docs/database.md#como-atualizar).
- Relações em entidades usam `Relation<T>`, para evitar dependência circular em ESM.
- Dinheiro: coluna inteira em centavos. Vencimento: coluna `DATE`.
- Toda consulta de dados do usuário filtra pelo usuário autenticado.

## Autenticação

Access token e refresh token em cookies `httpOnly`, com rotação do refresh. Toda rota é protegida por padrão; as públicas usam `@Public()`. Detalhes em [auth-jwt.md](../.claude/rules/auth-jwt.md).

## Assets de build

O `nest build` só emite arquivos TypeScript. Template de e-mail, JSON e outros arquivos usados em execução precisam ser declarados em `compilerOptions.assets` no `nest-cli.json` (com `watchAssets: true`). Sem isso, a falha só aparece depois do build.
