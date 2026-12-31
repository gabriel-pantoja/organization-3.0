# Banco de dados

MySQL 8.4 no Docker, em `127.0.0.1:3307`. Credenciais no `.env` da raiz (modelo em `.env.example`). **Atualize este documento a cada migration ou seed novo, e reescreva o [script SQL](#script-sql) a cada mudança no banco.**

## Bancos

| Banco | Para que serve |
|---|---|
| `organization` | Desenvolvimento |
| `organization_test` | Testes automatizados, que **apagam os dados** dele |

O `organization_test` é criado por `docker/mysql/init/01-test-database.sh` quando o volume é novo. Em um volume antigo, rode uma vez, na raiz:

```bash
docker compose exec db bash /docker-entrypoint-initdb.d/01-test-database.sh
```

## Tabelas

Charset `utf8mb4`, collation `utf8mb4_0900_ai_ci`: comparações de texto ignoram maiúsculas e acentos.

### `users`

Quem usa a aplicação. Criada pela migration `CreateUsers1798173404093`; entidade em [user.entity.ts](../organization-api/src/modules/users/entities/user.entity.ts).

| Coluna | Tipo | Nulo | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `varchar(36)` | não | gerado pela API | UUID, chave primária |
| `firstName` | `varchar(100)` | não | | Nome |
| `lastName` | `varchar(100)` | não | | Sobrenome |
| `email` | `varchar(254)` | não | | Único; a API salva em minúsculas |
| `passwordHash` | `varchar(255)` | sim | `NULL` | Hash argon2id. `NULL` enquanto a senha não for definida |
| `passwordTokenId` | `varchar(36)` | sim | `NULL` | `jti` do link de senha que ainda vale; `NULL` depois de usado |
| `createdAt` | `datetime(6)` | não | momento atual | Criação |
| `updatedAt` | `datetime(6)` | não | momento atual | Atualizado a cada alteração |

Índices: chave primária em `id` e índice único em `email`.

- `passwordHash` e `passwordTokenId` têm `select: false`: não vêm nas consultas, só quando pedidos.
- A senha em texto nunca é gravada.
- O link de senha vale 24 horas (a validade está dentro do token, não no banco) e uma única vez.

### `refresh_tokens`

Um registro por refresh token emitido; o token em si não é gravado. Criada pela migration `CreateRefreshTokens1798174737079`; entidade em [refresh-token.entity.ts](../organization-api/src/modules/auth/entities/refresh-token.entity.ts).

| Coluna | Tipo | Nulo | Descrição |
|---|---|---|---|
| `id` | `varchar(36)` | não | `jti` do token, chave primária |
| `userId` | `varchar(36)` | não | Dono; apagar o usuário apaga os registros |
| `familyId` | `varchar(36)` | não | Comum aos tokens de um mesmo login |
| `expiresAt` | `datetime` | não | Vencimento (7 dias) |
| `rotatedAt` | `datetime(3)` | sim | Quando foi trocado |
| `replacedById` | `varchar(36)` | sim | Substituto |
| `revokedAt` | `datetime(3)` | sim | Quando a sessão foi encerrada |
| `createdAt` | `datetime(6)` | não | Criação |
| `updatedAt` | `datetime(6)` | não | Atualizado a cada alteração (migration `AddRefreshTokenUpdatedAt1798258404461`) |

Índices: chave primária em `id`, índice em `familyId` e a chave estrangeira em `userId`. Os registros vencidos de um usuário são apagados no login seguinte dele.

### `bills`

Contas a pagar. Criada pela migration `CreateBills1798212657912`; entidade em [bill.entity.ts](../organization-api/src/modules/bills/entities/bill.entity.ts). `paidTime`, `paymentMethod` e `bank` vieram na `AddBillPayment1798656252773` e ficam `NULL` nas contas pagas antes dela.

| Coluna | Tipo | Nulo | Descrição |
|---|---|---|---|
| `id` | `varchar(36)` | não | UUID, chave primária |
| `userId` | `varchar(36)` | não | Dono; apagar o usuário apaga as contas |
| `description` | `varchar(100)` | não | Descrição |
| `amountCents` | `int` | não | Valor em centavos |
| `dueDate` | `date` | não | Vencimento |
| `paidAt` | `date` | sim | Dia do pagamento; `NULL` enquanto não paga |
| `paidTime` | `time` | sim | Hora do pagamento, em São Paulo |
| `paymentMethod` | `varchar(20)` | sim | `pix`, `boleto` ou `ted` |
| `bank` | `varchar(20)` | sim | Código do banco (ex.: `nubank`) |
| `categoryId` | `varchar(36)` | sim | Categoria; `NULL` quando não tem. Excluir a categoria volta para `NULL` |
| `createdAt` | `datetime(6)` | não | Criação |
| `updatedAt` | `datetime(6)` | não | Atualizado a cada alteração |

Índices: chave primária em `id` e índice em (`userId`, `dueDate`). "Atrasada" não é gravada.

### `migrations`

Controle interno do TypeORM: registra as migrations já aplicadas (`id`, `timestamp`, `name`). Não altere à mão.

### `categories`

Categorias de cada usuário. Criada pela migration `CreateCategories1798257383082`, que também adiciona `bills.categoryId` e dá o conjunto inicial a quem já tinha conta; entidade em [category.entity.ts](../organization-api/src/modules/categories/entities/category.entity.ts).

| Coluna | Tipo | Nulo | Descrição |
|---|---|---|---|
| `id` | `varchar(36)` | não | UUID, chave primária |
| `userId` | `varchar(36)` | não | Dono; apagar o usuário apaga as categorias |
| `name` | `varchar(40)` | não | Nome |
| `createdAt` | `datetime(6)` | não | Criação |
| `updatedAt` | `datetime(6)` | não | Atualizado a cada alteração |

Índices: chave primária em `id` e índice único em (`userId`, `name`), que pela collation trata "Saude" e "SAÚDE" como o mesmo nome.

Todo usuário nasce com Moradia, Alimentação, Transporte, Saúde, Lazer e Outros, na mesma transação do cadastro.

## Migrations

O schema só muda por migration; `synchronize` fica sempre desligado. Os arquivos ficam em `organization-api/src/database/migrations/`. Os comandos estão no [CLAUDE.md da API](../organization-api/CLAUDE.md#comandos). Uma migration já aplicada não é editada: crie outra.

## Script SQL

[organization-api/src/database/schema.sql](../organization-api/src/database/schema.sql) cria todas as tabelas, sem dados, num banco MySQL **vazio**. Serve para montar o banco sem rodar a API e para ver o schema inteiro num só lugar.

As tabelas declaram `CHARSET=utf8mb4` sem `COLLATE`, porque a `utf8mb4_0900_ai_ci` não existe em versões antigas do MySQL nem em boa parte das do MariaDB. Cada servidor usa a collation padrão dele para `utf8mb4` (no MySQL 8.4, a própria `utf8mb4_0900_ai_ci`).

- **O que faz:** `CREATE TABLE` de `users`, `categories`, `bills`, `refresh_tokens` e `migrations`, nesta ordem, por causa das chaves estrangeiras.
- **Única inserção:** as linhas de `migrations`, que marcam as migrations como já aplicadas. Sem elas, a API tentaria criar as tabelas de novo.
- **O que não faz:** não cria o banco nem o usuário, não apaga nada e não insere dados da aplicação. Se uma tabela já existir, para com erro.

Para rodar no container, na raiz do repositório, troque `NOME_DO_BANCO` por um banco vazio em que o usuário do `.env` tenha permissão:

```bash
docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql --default-character-set=utf8mb4 -u"$MYSQL_USER" NOME_DO_BANCO' < organization-api/src/database/schema.sql
```

### Como atualizar

Toda mudança no banco (migration nova ou revertida) exige reescrever o script, na mesma tarefa:

1. Gere e aplique a migration (`npm run migration:run`).
2. Para cada tabela alterada, copie para o script o resultado de `SHOW CREATE TABLE nome;` (veja [Consultar o banco](#consultar-o-banco)), sem o `COLLATE=...` do final.
3. Acrescente a migration ao `INSERT` do final.
4. Rode `npm test -- src/database/schema.integration-spec.ts`.

O [teste](../organization-api/src/database/schema.integration-spec.ts) monta o `organization_test` pelas migrations e pelo script e falha se os dois divergirem, ou se faltar uma migration no `INSERT`. A migration nova também precisa estar em `organization-api/test/database.ts`.

## Seeds

Dados fictícios para desenvolvimento, em `organization-api/src/database/seeds/`.

| Nome | E-mail | Senha |
|---|---|---|
| Ana Souza | `ana.souza@example.com` | `senha-teste-123` |
| Bruno Lima | `bruno.lima@example.com` | `senha-teste-123` |
| Carla Mendes | `carla.mendes@example.com` | `senha-teste-123` |
| Diego Rocha | `diego.rocha@example.com` | `senha-teste-123` |
| Elisa Martins | `elisa.martins@example.com` | sem senha |
| Gabriel Pantoja | `gp_alves@outlook.com` | `1234` |

A conta sem senha representa quem se cadastrou e ainda não usou o link.

Cada conta criada pelo seed ganha as categorias iniciais. Ana e Bruno ganham ainda 9 contas cada, já com categoria, como as dos dados simulados do front: três no mês atual (uma paga), uma em cada um dos cinco meses anteriores (pagas) e uma no seguinte. As datas partem do dia em que o seed roda, e quem já tem alguma conta não recebe outras.

- **Quando roda:** antes de o `npm run start:dev` subir a API, depois das migrations. Também por `npm run seed`, com as tabelas já criadas. O `docker compose up` sozinho não roda o seed.
- **Repetição:** cria só os e-mails que faltam (e as contas de quem não tem nenhuma). Não altera nem duplica os que já existem.
- **Ambiente:** só com `NODE_ENV=development`, porque a senha é conhecida.
- **Login:** as contas com senha entram por [`POST /api/auth/login`](api-endpoints.md#post-apiauthlogin).

## Consultar o banco

Na raiz do repositório:

```bash
docker compose exec db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql --default-character-set=utf8mb4 -u"$MYSQL_USER" "$MYSQL_DATABASE"'
```

Depois, por exemplo: `SHOW TABLES;`, `DESCRIBE users;` ou `SELECT firstName, email FROM users;`.

## Recomeçar do zero

`docker compose down -v` **apaga todos os dados** do banco local. Depois, `docker compose up -d --wait` recria os bancos, e `npm run start:dev` recria as tabelas e os dados fictícios.
