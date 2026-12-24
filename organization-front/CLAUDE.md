# CLAUDE.md — Front

Especificação técnica do front do Organization. O contexto geral (produto, convenções, definição de pronto, git) está no [CLAUDE.md da raiz](../CLAUDE.md).

> **A versão é o Angular 22.** Antes de escrever código com biblioteca, consulte no context7 a documentação da versão instalada.

## Stack

| Item | Escolha |
|---|---|
| Framework | Angular 22, componentes standalone, sem `zone.js` (zoneless) e `OnPush` por padrão |
| Linguagem | TypeScript 6, `strict` e `strictTemplates` |
| Estilos | Tailwind CSS 4 com os tokens do design system |
| Componentes | spartan-ng (`@spartan-ng/brain` + `helm` em `libs/ui/`) |
| Ícones e fonte | Lucide via `ng-icon`; Geist via `@fontsource-variable/geist` |
| Formulários | Signal Forms (`@angular/forms/signals`) |
| HTTP e assíncrono | `HttpClient` e RxJS |
| Testes unitários e de integração | Vitest com jsdom (`ng test`) |
| Testes e2e | Playwright (proposto, ainda não instalado) |

## Boas práticas e ferramentas

| Recurso | Quando usar |
|---|---|
| `.claude/rules/angular-*.md` | Carregam sozinhas, conforme o arquivo editado |
| Skill `angular-developer` | Ao planejar ou implementar algo no front |
| MCP `angular-cli` (`.mcp.json`) | `search_documentation` com `version: 22`; `find_examples` e `get_best_practices` como apoio |
| `npm run lint` | Antes de encerrar qualquer tarefa no front |

Em caso de conflito entre a skill e este arquivo ou as regras, valem este arquivo e as regras. O MCP roda em modo somente leitura.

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

npm test -- --watch=false                              # suíte completa
npm test -- --watch=false --include='**/arquivo.spec.ts'

npx tsc --noEmit -p tsconfig.app.json                  # tipos da aplicação
npx tsc --noEmit -p tsconfig.spec.json                 # tipos dos testes

npx ng generate component features/<funcionalidade>/<nome>
npx ng g @spartan-ng/cli:ui <componente>               # só o que for usar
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
- Nomes no estilo atual do Angular: `login.ts` com a classe `Login`, sem sufixo `.component`.
- `libs/ui/` é código gerado pelo spartan: ajuste só quando o design pedir. Fica fora do lint.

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

- Testes do Vitest nunca acessam a API real.

## Estilos e design

- A referência é o [design system](../docs/design-system/README.md). Consulte antes de criar ou mudar uma tela.
- Cores, raios e tipografia são tokens. Componentes não usam hex ou px soltos.
- O arquivo global é `src/styles.css`. O tema (classe `dark` no `<html>`) é aplicado por um script em `src/index.html`.

## Antes de encerrar uma tarefa

Lint, testes, tipos (os dois `tsconfig`) e build passando.

## Pendências

Ainda não existem; não assuma que funcionam:

- Prefixo `/api` na API (o proxy em `src/proxy.conf.json` já está configurado)
- Chamada de login: a tela valida os campos e não envia nada
- Telas de `/register` e `/forgot-password`: os links existem e hoje voltam para o login
- Seletor de tema (`app-theme-toggle`)
- Pastas `core/` e `shared/`, a criar com o primeiro conteúdo
