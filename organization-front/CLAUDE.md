# CLAUDE.md — Front

Especificação técnica do front do Organization. O contexto geral (produto, convenções, definição de pronto, git) está no [CLAUDE.md da raiz](../CLAUDE.md).

> **A versão é o Angular 22.** Antes de escrever código com biblioteca, consulte no context7 a documentação da versão instalada.

## Stack

| Item | Escolha |
|---|---|
| Framework | Angular 22, componentes standalone, sem `zone.js` (zoneless) e `OnPush` por padrão |
| Linguagem | TypeScript 6, `strict` e `strictTemplates` |
| Estilos | Tailwind CSS 4 com os tokens do design system |
| Componentes | spartan-ng (`@spartan-ng/brain` + `helm` em `src/app/shared/components/ui/`) |
| Gráficos | `chart` do spartan sobre TanStack Charts |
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

npx ng generate component modules/<tela>               # nova tela: siga "Criar uma tela"
npx ng generate component shared/components/<nome>     # reutilizado
npx ng generate service core/services/<nome>
npx ng generate interface core/interfaces/<nome>
npx ng generate enum core/enums/<nome>
npx ng g @spartan-ng/cli:ui <componente>               # só o que for usar
```

## Arquitetura

SPA renderizada no navegador. Estrutura alvo:

```
src/app/
├── core/                 # o que existe uma vez na aplicação (também interceptors)
│   ├── constants/        # valores fixos (limites dos campos)
│   ├── enums/            # todos os enums
│   ├── guards/           # todos os guards de rota
│   ├── interfaces/       # todas as interfaces de dados
│   └── services/         # todos os services
├── shared/
│   ├── components/       # todos os componentes reutilizados
│   │   ├── ui/           # base gerada pelo spartan-ng
│   │   └── <nome>/       # componentes do projeto
│   └── pipes/
└── modules/<tela>/       # um módulo por tela: a tela, seu módulo e testes
    └── components/       # componentes usados só por esta tela
```

- Cada tela é um módulo (`login`, `register`), sem agrupar por assunto. Os componentes continuam standalone.
- Cada módulo tem seu `<tela>.module.ts`, um `NgModule` que declara as rotas com `RouterModule.forChild`. O `app.routes.ts` o carrega com `loadChildren`.
- Componentes cuidam da tela; chamadas HTTP ficam em services.
- Enums, interfaces de dados e services ficam em `core/`, mesmo os usados por uma só tela. Não os crie dentro de `modules/` nem de `shared/`.
- Um módulo não importa de outro: o que for comum vai para `shared/` ou `core/`.
- Estado local com signals; fluxos assíncronos com RxJS.
- Assets estáticos vão em `public/`.
- Nomes no estilo atual do Angular: `login.ts` com a classe `Login`, sem sufixo `.component`.

## Criar uma tela

Use `modules/login/` como modelo.

1. Gere o componente: `npx ng generate component modules/<tela>`.
2. No `<tela>.css`, comece com `@reference '../../../styles.css';`.
3. Crie o `<tela>.module.ts`, com a rota e o título (`Nome da tela · Organization`) em `RouterModule.forChild`. O comando não gera esse arquivo.
4. Em `app.routes.ts`, adicione a rota com `loadChildren`, antes da rota `**`. Tela com sessão entra nos `children` da rota do `AppShell`; a tela não inclui o menu.
5. Inclua o endereço novo em `app.routes.spec.ts`.

Toda tela que carrega dados mostra carregando (`app-loading`), erro (`app-load-error`) e vazio (`app-empty-state`). Campos usam as regras de `core/services/form-rules.ts`, com os limites de `core/constants/field-limits.ts`, e falhas passam por `failureMessage`. O título vem de `app-page-header` e a área de toque, do utilitário `touch-target`. Botão de envio em espera fica desabilitado, com `aria-busy` e `hlm-spinner` (`aria-hidden="true"`), sem mudar o texto. A abertura do app e a troca de tela já são avisadas na raiz (`app.ts`).

## Componentes

| Onde | O que vai | Como importar |
|---|---|---|
| `src/app/shared/components/ui/<nome>/` | Base gerada pelo spartan | `@spartan-ng/helm/<nome>` |
| `src/app/shared/components/<nome>/` | Componentes do projeto usados por mais de uma tela | caminho relativo |
| `src/app/modules/<tela>/components/` | Componentes usados só por aquela tela | caminho relativo |

Instalados em `ui/`: `button`, `card`, `field`, `dialog`, `input`, `label`, `separator`, `alert-dialog`, `chart`, `spinner` e `utils`.

Componentes do projeto em `shared/components/`: `brand` (símbolo e nome), `app-shell` (menu e saída), `access-card`, `page-header`, `loading`, `load-error`, `empty-state`, `user-menu` (avatar com perfil e tema), `money` (e a conversão em `amount.ts`), `due-date`, `status-badge`, `confirm-delete`, `summary-card`, `status-chart`, `monthly-chart` e `infinite-list` (lista paginada com rolagem própria; ver [paginação](../docs/pagination.md)). Os previstos estão no [design system](../docs/design-system/componentes.md).

- Antes de criar um componente, veja se já existe em `shared/components/`.
- Ao criar ou adicionar um componente em `shared/components/`, atualize as listas acima.
- `ui/` é código gerado: ajuste só quando o design pedir. Fica fora do lint.

## Comunicação com a API

- O front chama caminhos relativos começando em `/api` (ex.: `/api/bills`). Nenhum endereço da API fica fixo no código.
- Em desenvolvimento, o proxy do `ng serve` (`src/proxy.conf.json`) encaminha `/api/**` para `http://localhost:3000`. Mudou o proxy, reinicie o servidor.
- Como tudo sai da mesma origem, o cookie de sessão `httpOnly` funciona sem CORS. O front nunca guarda token em `localStorage`.
- Dinheiro chega em centavos e vencimento como `AAAA-MM-DD`. Formate só na exibição, sem converter a data em um instante com fuso.

### Integração

Todos os services chamam a API. O dashboard lê o resumo de `/api/summary` (`SummaryService`), sem calcular nada no front. Veja a [ordem de desenvolvimento](../docs/project-plan.md).

- Nenhum dado simulado fica no app: a API simulada dos testes de tela está em `src/testing/`.

## Testes

| Sufixo | Tipo | API | Local |
|---|---|---|---|
| `*.spec.ts` | Unitário e integração de componentes, services, pipes e guards | Simulada com `HttpTestingController` | Ao lado do código |
| `*.e2e-spec.ts` | Fluxo completo no navegador | A definir ao instalar o Playwright | `e2e/` |

- Testes do Vitest nunca acessam a API real.
- Teste de tela com contas ou categorias usa `provideFakeData()` de `src/testing/`; o teste do service confere as chamadas com `HttpTestingController`.
- Teste que precisa de sessão usa `signIn()` de `src/testing/`; depois de responder uma requisição de envio de formulário, espere `afterResponse()`.

## Estilos e design

- A referência é o [design system](../docs/design-system/README.md). Consulte antes de criar ou mudar uma tela.
- Cores, raios e tipografia são tokens. Componentes não usam hex ou px soltos.
- Cada tela tem seu arquivo CSS (`<tela>.css`, ligado por `styleUrl`). O template usa classes com nome (`login__title`), sem utilitários do Tailwind soltos; os utilitários vão no CSS com `@apply`.
- Todo CSS de componente com `@apply` começa com `@reference` apontando para `src/styles.css` (ex.: `@reference '../../../styles.css';`).
- `src/styles.css` guarda só o que é global: tokens, base e ajustes do spartan. Estilo de uma tela não vai nele.
- O tema (classe `dark` no `<html>`) é aplicado por um script em `src/index.html`.

## Antes de encerrar uma tarefa

Lint, testes, tipos (os dois `tsconfig`) e build passando.

## Pendências

Ainda não existem; não assuma que funcionam:

- Gráficos: `@tanstack/charts` 0.16.0 é alpha; atualize junto com o spartan e confira a API instalada, não a documentação 1.x
- Envio de e-mail: o link para definir ou recuperar a senha aparece só no log da API. O front lê o token sem conferir a assinatura
- Pasta `shared/pipes/`, a criar com o primeiro conteúdo
