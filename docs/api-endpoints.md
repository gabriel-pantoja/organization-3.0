# Endpoints da API

Todos os endpoints que existem hoje e para que serve cada um. **Atualize este documento a cada endpoint criado, alterado ou removido.**

Endereço local: `http://localhost:3000`. Para subir a API, dentro de `organization-api/`: `npm run start:dev` (com o banco rodando; o comando aplica as migrations e cria os [usuários fictícios](../organization-api/CLAUDE.md#dados-fictícios)).

| Método e rota | Para que serve | Acesso |
|---|---|---|
| [`GET /api`](#get-api) | Conferir se a API está no ar | Público |
| [`GET /api/docs`](#get-apidocs) | Documentação interativa (Swagger) | Público, fora de produção |
| [`POST /api/auth/register`](#post-apiauthregister) | Criar a conta, ainda sem senha | Público |
| [`PUT /api/auth/password`](#put-apiauthpassword) | Definir a senha com o token do link | Público (exige o token) |
| [`POST /api/auth/password-links`](#post-apiauthpassword-links) | Pedir o link para recuperar a senha | Público |
| [`POST /api/auth/login`](#post-apiauthlogin) | Entrar | Público |
| [`POST /api/auth/refresh`](#post-apiauthrefresh) | Renovar a sessão | Público (exige o cookie de refresh) |
| [`POST /api/auth/logout`](#post-apiauthlogout) | Sair | Público |
| [`GET /api/auth/me`](#get-apiauthme) | Dados de quem está logado | Sessão |
| [`PATCH /api/users/me`](#patch-apiusersme) | Alterar nome e sobrenome | Sessão |
| [`PATCH /api/users/me/password`](#patch-apiusersmepassword) | Trocar a senha | Sessão |
| [`POST /api/bills`](#post-apibills) | Cadastrar uma conta | Sessão |
| [`GET /api/bills`](#get-apibills) | Listar as contas do mês | Sessão |
| [`GET /api/bills/:id`](#get-apibillsid) | Buscar uma conta | Sessão |
| [`PATCH /api/bills/:id`](#patch-apibillsid) | Alterar, marcar e desmarcar como paga | Sessão |
| [`DELETE /api/bills/:id`](#delete-apibillsid) | Excluir uma conta | Sessão |
| [`GET /api/categories`](#get-apicategories) | Listar as categorias, paginado | Sessão |
| [`GET /api/categories/options`](#get-apicategoriesoptions) | Todas as categorias, para os campos de seleção | Sessão |
| [`POST /api/categories`](#post-apicategories) | Criar uma categoria | Sessão |
| [`PATCH /api/categories/:id`](#patch-apicategoriesid) | Renomear uma categoria | Sessão |
| [`DELETE /api/categories/:id`](#delete-apicategoriesid) | Excluir uma categoria | Sessão |
| [`GET /api/summary`](#get-apisummary) | Resumo do mês para o dashboard | Sessão |

Toda rota exige sessão, menos as marcadas como públicas.

## Sessão

O login grava dois cookies `httpOnly` e `SameSite=Lax` (`Secure` em produção). Os tokens nunca aparecem no corpo da resposta.

| Cookie | Vale | Enviado para |
|---|---|---|
| `access_token` | 15 minutos | todas as rotas |
| `refresh_token` | 7 dias, renovados a cada troca | `/api/auth` |

Quando o acesso vence, a resposta é `401`: chame `POST /api/auth/refresh` e repita a requisição.

## Limite de requisições

Por minuto e por endereço: 5 em `register`, `password`, `password-links`, `login` e `users/me/password`; 30 em `refresh`; 100 nas demais, por rota. Acima disso a resposta é `429`, em qualquer rota.

Um `:id` que não é UUID responde `400`. Toda resposta leva os cabeçalhos de segurança padrão do NestJS (`Content-Security-Policy`, `X-Content-Type-Options` e outros).

## Formato dos erros

```json
{ "statusCode": 409, "message": "Este e-mail já está cadastrado.", "error": "Conflict" }
```

Nos erros de validação, `message` é uma lista com as regras violadas (em inglês).

## `GET /api`

Responde `200` com o texto `Hello World!`. Serve só para verificar que o servidor está no ar; não consulta o banco.

## `GET /api/docs`

Tela do Swagger, para ver e testar os endpoints no navegador. O documento OpenAPI em JSON fica em `/api/docs-json`. Os dois são desligados quando `NODE_ENV=production`.

## `POST /api/auth/register`

Primeiro passo da [criação de conta](project-plan.md#criação-de-conta): grava o usuário **sem senha** e gera o link para defini-la, válido por 24 horas.

| Campo | Regra |
|---|---|
| `firstName` | obrigatório, até 100 caracteres |
| `lastName` | obrigatório, até 100 caracteres |
| `email` | e-mail válido, até 254 caracteres; salvo em minúsculas |

| Status | Quando |
|---|---|
| `201` | Conta criada. Corpo: `id`, `firstName`, `lastName`, `email` |
| `400` | Algum campo inválido |
| `409` | E-mail já cadastrado |
| `429` | Limite de requisições |

```bash
curl -i -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"firstName":"Maria","lastName":"Silva","email":"maria@example.com"}'
```

### Onde pegar o link

A API envia o link por e-mail (SMTP, variáveis `MAIL_*` do `.env`). Em desenvolvimento, o padrão é o Mailpit do Docker: a caixa de entrada fica em <http://localhost:8025> e nada sai da máquina. O token é o trecho depois de `token=`. O link nunca vai para o log.

O envio não é esperado pela resposta: se o servidor de e-mail falhar, a rota responde igual e o erro aparece no log. A pessoa pede outro link em [`POST /api/auth/password-links`](#post-apiauthpassword-links).

## `PUT /api/auth/password`

Segundo passo: recebe o token do link e a senha nova. O usuário é identificado **somente pelo token**; a API não aceita id no corpo.

| Campo | Regra |
|---|---|
| `token` | o token do link |
| `password` | de 8 a 128 caracteres; só o hash (argon2id) é gravado |

| Status | Quando |
|---|---|
| `204` | Senha definida. Sem corpo |
| `400` | Campo inválido, ou link adulterado, vencido (24 horas) ou já usado |
| `429` | Limite de requisições |

O link vale **uma única vez**. Definir a senha encerra todas as sessões do usuário.

```bash
curl -i -X PUT http://localhost:3000/api/auth/password \
  -H 'Content-Type: application/json' \
  -d '{"token":"COLE_O_TOKEN_AQUI","password":"minha-senha-nova"}'
```

## `POST /api/auth/password-links`

[Recuperação de senha](project-plan.md#recuperação-de-senha): gera um link novo, válido por 24 horas, e invalida o anterior. O link é usado em [`PUT /api/auth/password`](#put-apiauthpassword). Serve também para quem se cadastrou e perdeu o primeiro link.

| Campo | Regra |
|---|---|
| `email` | e-mail válido |

| Status | Quando |
|---|---|
| `204` | Pedido recebido. A resposta é a mesma, exista ou não a conta |
| `400` | E-mail inválido |
| `429` | Limite de requisições |

Pedir o link não muda nada na conta: a senha atual e as sessões continuam valendo até o link ser usado. O link chega por e-mail, como no [cadastro](#onde-pegar-o-link).

```bash
curl -i -X POST http://localhost:3000/api/auth/password-links \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana.souza@example.com"}'
```

## `POST /api/auth/login`

Abre a sessão e grava os cookies.

| Campo | Regra |
|---|---|
| `email` | e-mail válido |
| `password` | obrigatória, até 128 caracteres |

| Status | Quando |
|---|---|
| `200` | Entrou. Corpo: `id`, `firstName`, `lastName`, `email` |
| `400` | Algum campo inválido |
| `401` | E-mail ou senha incorretos, ou senha ainda não definida (a mensagem é a mesma) |
| `429` | Limite de requisições |

```bash
curl -i -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana.souza@example.com","password":"senha-teste-123"}'
```

## `POST /api/auth/refresh`

Troca o refresh token por um novo e emite outro acesso. Sem corpo.

| Status | Quando |
|---|---|
| `204` | Cookies novos |
| `401` | Sem cookie, ou sessão vencida ou encerrada |
| `429` | Limite de requisições |

Cada refresh token vale uma troca. Repetido em até 10 segundos (chamadas simultâneas), devolve o mesmo substituto; depois disso é tratado como cópia e **a sessão inteira é encerrada**.

```bash
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:3000/api/auth/refresh
```

## `POST /api/auth/logout`

Encerra a sessão deste login e apaga os cookies. Responde `204` mesmo sem sessão. As sessões de outros aparelhos continuam. Um `access_token` copiado antes da saída ainda vale até vencer (15 minutos).

```bash
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:3000/api/auth/logout
```

## `GET /api/auth/me`

| Status | Quando |
|---|---|
| `200` | Corpo: `id`, `firstName`, `lastName`, `email` |
| `401` | Sem sessão válida |

```bash
curl -i -b cookies.txt http://localhost:3000/api/auth/me
```

## `PATCH /api/users/me`

Altera o perfil de quem está logado. O usuário vem da sessão; `id`, `email` e outros campos no corpo são ignorados.

| Campo | Regra |
|---|---|
| `firstName` | obrigatório, até 100 caracteres |
| `lastName` | obrigatório, até 100 caracteres |

| Status | Quando |
|---|---|
| `200` | Corpo: `id`, `firstName`, `lastName`, `email` |
| `400` | Algum campo inválido |
| `401` | Sem sessão válida |

```bash
curl -i -b cookies.txt -X PATCH http://localhost:3000/api/users/me \
  -H 'Content-Type: application/json' \
  -d '{"firstName":"Ana","lastName":"Lima"}'
```

## `PATCH /api/users/me/password`

Troca a senha de quem está logado. **Encerra as sessões dos outros aparelhos**, invalida um link de senha pendente e grava cookies novos, para este continuar logado.

| Campo | Regra |
|---|---|
| `currentPassword` | a senha atual |
| `newPassword` | de 8 a 128 caracteres |

| Status | Quando |
|---|---|
| `204` | Senha trocada. Sem corpo, com cookies novos |
| `400` | Campo inválido ou senha atual incorreta |
| `401` | Sem sessão válida |
| `429` | Limite de requisições |

```bash
curl -i -b cookies.txt -c cookies.txt -X PATCH http://localhost:3000/api/users/me/password \
  -H 'Content-Type: application/json' \
  -d '{"currentPassword":"senha-teste-123","newPassword":"outra-senha-123"}'
```

## Contas

Cada pessoa só alcança as próprias contas: o usuário vem da sessão, e a conta de outra pessoa responde `404`, igual a uma que não existe. Todas as rotas respondem `401` sem sessão.

```json
{
  "id": "0b8f3c1e-…",
  "description": "Aluguel",
  "amountCents": 150000,
  "dueDate": "2027-01-10",
  "categoryId": null,
  "paidAt": null,
  "paidTime": null,
  "paymentMethod": null,
  "bank": null
}
```

`amountCents` é o valor em centavos (`150000` = R$ 1.500,00). `paidAt` é o dia do pagamento, ou `null` enquanto não foi paga; `paidTime` (`HH:mm`, em São Paulo), `paymentMethod` e `bank` completam o pagamento e são `null` sem ele (ou em contas pagas antes de existirem). "Atrasada" não é um campo: é a conta não paga com vencimento antes de hoje (`America/Sao_Paulo`). `categoryId` é o id de uma [categoria](#categorias) da pessoa, ou `null`.

## `POST /api/bills`

| Campo | Regra |
|---|---|
| `description` | obrigatória, até 100 caracteres |
| `amountCents` | inteiro de 1 a 2147483647 |
| `dueDate` | data que existe, `AAAA-MM-DD` |
| `categoryId` | opcional: id de uma categoria sua, ou `null` |

Responde `201` com a conta, ainda não paga, ou `400` (também para categoria que não existe ou é de outra pessoa).

```bash
curl -i -b cookies.txt -X POST http://localhost:3000/api/bills \
  -H 'Content-Type: application/json' \
  -d '{"description":"Aluguel","amountCents":150000,"dueDate":"2027-01-10"}'
```

## `GET /api/bills`

| Parâmetro | Regra |
|---|---|
| `month` | obrigatório, `AAAA-MM`: mês do vencimento |
| `status` | opcional: `pending` (vence hoje ou depois), `overdue` (atrasada) ou `paid` |
| `categoryId` | opcional: só as contas desta categoria |
| `page`, `limit` | opcionais: [paginação](pagination.md) (padrão 1 e 20; `limit` até 100) |

Responde `200` com a [página](pagination.md#contrato) (`items`, `page`, `limit`, `total`), ou `400`. Ordem: não pagas (atrasadas e depois pendentes) e então pagas, cada grupo por vencimento.

```bash
curl -i -b cookies.txt 'http://localhost:3000/api/bills?month=2027-01&status=overdue&page=1&limit=20'
```

## `GET /api/bills/:id`

Responde `200` com a conta, ou `404`.

## `PATCH /api/bills/:id`

Muda só o que for enviado: `description`, `amountCents`, `dueDate`, `categoryId` (mesmas regras do cadastro) e `payment`. Só `categoryId` e `payment` aceitam `null`.

`payment` marca como paga e `null` desmarca, apagando os dados. Enviar de novo substitui o pagamento. Os quatro campos são obrigatórios:

| Campo | Valores |
|---|---|
| `date` | `AAAA-MM-DD`, até hoje (`America/Sao_Paulo`) |
| `time` | `HH:mm` |
| `method` | `pix`, `boleto` ou `ted` |
| `bank` | `banco-do-brasil`, `bradesco`, `btg-pactual`, `c6-bank`, `caixa`, `inter`, `itau`, `mercado-pago`, `nubank`, `picpay`, `santander`, `sicoob`, `sicredi` ou `other` |

Responde `200` com a conta, `400` ou `404`.

```bash
curl -i -b cookies.txt -X PATCH http://localhost:3000/api/bills/ID_DA_CONTA \
  -H 'Content-Type: application/json' \
  -d '{"payment":{"date":"2027-01-10","time":"14:30","method":"pix","bank":"nubank"}}'
```

## `DELETE /api/bills/:id`

Responde `204`, ou `404`.

## Categorias

Cada pessoa tem as próprias categorias e começa com Moradia, Alimentação, Transporte, Saúde, Lazer e Outros. A de outra pessoa responde `404`. Todas as rotas respondem `401` sem sessão.

```json
{ "id": "6a1d9c02-…", "name": "Moradia" }
```

O `name` é obrigatório, com até 40 caracteres, e não se repete: maiúsculas e acentos não diferenciam ("saude" é igual a "Saúde").

## `GET /api/categories`

Aceita `page` e `limit` ([paginação](pagination.md)). Responde `200` com a página (`items`, `page`, `limit`, `total`) em ordem alfabética, ou `400`.

```bash
curl -i -b cookies.txt 'http://localhost:3000/api/categories?page=1&limit=20'
```

## `GET /api/categories/options`

Responde `200` com **todas** as categorias (`[{ "id", "name" }]`), em ordem alfabética, para preencher campos de seleção. A lista é curta por causa do limite de 100 por pessoa.

```bash
curl -i -b cookies.txt http://localhost:3000/api/categories/options
```

## `POST /api/categories`

Corpo: `name`. Responde `201` com a categoria, `400` (nome inválido, ou limite de 100 categorias por pessoa) ou `409` (nome já usado).

```bash
curl -i -b cookies.txt -X POST http://localhost:3000/api/categories \
  -H 'Content-Type: application/json' \
  -d '{"name":"Educação"}'
```

## `PATCH /api/categories/:id`

Corpo: `name`. Responde `200` com a categoria, `400`, `404` ou `409`.

## `DELETE /api/categories/:id`

Responde `204`, ou `404`. As contas da categoria continuam, sem categoria.

## `GET /api/summary`

O resumo do mês atual (`America/Sao_Paulo`), sem parâmetros. Valores em centavos. Responde `200`, ou `401` sem sessão.

```json
{
  "month": "2027-01",
  "totalCents": 224990,
  "totals": { "paid": 65000, "pending": 9990, "overdue": 150000 },
  "history": [{ "month": "2026-08", "cents": 198000 }],
  "overdue": [],
  "overdueCount": 0,
  "upcoming": []
}
```

| Campo | Conteúdo |
|---|---|
| `totalCents`, `totals` | o mês atual: total, pago, a vencer e atrasado |
| `history` | 6 meses, do mais antigo ao atual, com `0` no mês sem contas |
| `overdue` | as 5 contas atrasadas mais antigas dos últimos 6 meses |
| `overdueCount` | quantas contas atrasadas há nos últimos 6 meses |
| `upcoming` | até 5 pendentes, de hoje ao fim do mês seguinte |

`overdue` e `upcoming` trazem [contas](#contas) no formato das demais rotas.

```bash
curl -i -b cookies.txt http://localhost:3000/api/summary
```
