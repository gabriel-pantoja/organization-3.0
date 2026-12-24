# CLAUDE.md — Front

Especificação técnica do front do Organization. O contexto geral (produto, convenções, definição de pronto, git) está no [CLAUDE.md da raiz](../CLAUDE.md).

> **Alvo: Angular 22, com spartan-ng e Tailwind 4** (decidido; ver [design system](../docs/design-system/README.md)). A atualização ainda não foi feita: **o código está em Angular 19** e, até lá, vale o que segue.
>
> **A versão é o Angular 19.** APIs de versões mais novas podem não existir aqui. Antes de escrever código, consulte no context7 a documentação da versão 19 e siga os avisos de depreciação.

## Stack

| Item | Escolha |
|---|---|
| Framework | Angular 19, componentes standalone, com `zone.js` |
| Linguagem | TypeScript 5.7, `strict` e `strictTemplates` |
| Estilos | SCSS |
| HTTP e assíncrono | `HttpClient` e RxJS |
| Testes unitários e de integração | Karma e Jasmine |
| Testes e2e | Playwright (proposto, ainda não instalado) |

## Boas práticas e ferramentas

| Recurso | Quando usar |
|---|---|
| `.claude/rules/angular-*.md` | Carregam sozinhas, conforme o arquivo editado |
| Skill `angular-developer` | Ao planejar ou implementar algo no front |
| MCP `angular-cli` (`.mcp.json`) | `search_documentation` com `version: 19`; `find_examples` e `get_best_practices` como apoio |
| `npm run lint` | Antes de encerrar qualquer tarefa no front |

A skill e o `get_best_practices` são escritos para versões mais novas. Em caso de conflito, valem este arquivo e as regras. O MCP roda pelo CLI 21, separado do CLI 19 do projeto, em modo somente leitura.

## Ambiente

O front roda direto na máquina, sem container. Subir o ambiente **não** inicia o servidor do front: só rode `npm start` quando o usuário pedir ("rode o projeto", "suba o servidor").

Comandos que não terminam (`npm start`, `npm run watch`, `npm test` sem `--watch=false`) rodam em segundo plano. Depois de subir o servidor, confirme antes de dizer que funcionou:

```bash
curl --retry 15 --retry-delay 2 --retry-connrefused -I http://localhost:4200   # espera 200
```

## Comandos

Rodar dentro de `organization-front/`:

```bash
npm install                                            # primeira vez
npm start                                              # porta 4200
npm run build                                          # build de produção em dist/
npm run lint                                           # angular-eslint

npm test -- --watch=false --browsers=ChromeHeadless    # suíte completa
npm test -- --watch=false --browsers=ChromeHeadless --include='**/arquivo.spec.ts'

npx tsc --noEmit -p tsconfig.app.json                  # tipos da aplicação
npx tsc --noEmit -p tsconfig.spec.json                 # tipos dos testes

npx ng generate component <funcionalidade>/<nome>
```

## Arquitetura

SPA renderizada no navegador. Estrutura alvo:

```
src/app/
├── core/                 # o que existe uma vez: autenticação, guards, interceptors
├── shared/               # componentes e pipes reutilizados
└── features/<nome>/      # telas, componentes, services e rotas da funcionalidade
```

- Cada funcionalidade é carregada sob demanda (`loadComponent` ou `loadChildren`).
- Componentes cuidam da tela; chamadas HTTP ficam em services.
- Uma funcionalidade não importa de outra: o que for comum vai para `shared/` ou `core/`.
- Estado local com signals; fluxos assíncronos com RxJS.
- Assets estáticos vão em `public/`.

## Comunicação com a API

- O front chama caminhos relativos começando em `/api` (ex.: `/api/bills`). Nenhum endereço da API fica fixo no código.
- Em desenvolvimento, o proxy do `ng serve` (`src/proxy.conf.json`) encaminha `/api/**` para `http://localhost:3000`. Mudou o proxy, reinicie o servidor.
- Como tudo sai da mesma origem, o cookie de sessão `httpOnly` funciona sem CORS. O front nunca guarda token em `localStorage`.
- Dinheiro chega em centavos e vencimento como `AAAA-MM-DD`. Formate só na exibição, sem converter a data em um instante com fuso.

## Testes

| Sufixo | Tipo | API | Local |
|---|---|---|---|
| `*.spec.ts` | Unitário e integração de componentes, services, pipes e guards | Simulada com `HttpTestingController` | Ao lado do código |
| `*.e2e-spec.ts` | Fluxo completo no navegador | A definir ao instalar o Playwright | `e2e/` |

- Testes do Karma nunca acessam a API real.

## Estilos e design

- A referência é o [design system](../docs/design-system/README.md). Consulte antes de criar ou mudar uma tela.
- Cores, raios e tipografia são tokens. Componentes não usam hex ou px soltos.
- Até a migração, o arquivo global é `src/styles.scss`; depois passa a ser `src/styles.css`, com Tailwind.

## Antes de encerrar uma tarefa

Lint, testes, tipos (os dois `tsconfig`) e build passando.

## Pendências da Fundação (Fase 01)

Ainda não existem; não assuma que funcionam:

- Proxy (`src/proxy.conf.json` e `proxyConfig` no `angular.json`) e o prefixo `/api` na API
- `provideHttpClient` na configuração da aplicação
- Pastas `core/`, `shared/` e `features/`
- Substituir a tela de exemplo do Angular e os testes dela
