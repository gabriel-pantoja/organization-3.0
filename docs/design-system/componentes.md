# Componentes

Todos os componentes reutilizados ficam em `organization-front/src/app/shared/components/`. A base vem do spartan-ng, na subpasta `ui/`, e pode ser ajustada. Adicione só o que for usar:

```bash
ng g @spartan-ng/cli:ui button
```

## Do spartan

| Componente                              | Uso no Organization                                 |
| --------------------------------------- | --------------------------------------------------- |
| `button`                                | Ações                                               |
| `field`, `input`, `label`               | Formulários                                         |
| `select`                                | Categoria, situação, tipo de conta                  |
| `date-picker`, `calendar`               | Vencimento e data do pagamento                      |
| `checkbox`, `radio-group`, `switch`     | Opções                                              |
| `card`                                  | Agrupamento de conteúdo                             |
| `table`                                 | Lista de contas no computador                       |
| `badge`                                 | Situação                                            |
| `dialog`                                | Recuperar senha e formulário de conta no computador |
| `sheet`                                 | Formulário e filtros no celular                     |
| `alert-dialog`                          | Confirmar exclusão                                  |
| `dropdown-menu`                         | Ações da linha                                      |
| `sidebar`                               | Navegação no computador                             |
| `chart`                                 | Gráficos do dashboard (TanStack Charts 0.16, alpha) |
| `alert`, `spinner`                      | Avisos e espera em botões                           |

## Botão

| Variante      | Quando                            |
| ------------- | --------------------------------- |
| `default`     | Ação principal. **Uma por tela.** |
| `outline`     | Ação secundária                   |
| `ghost`       | Ação em linha de lista, ícone     |
| `destructive` | Excluir, sempre com confirmação   |
| `link`        | Navegação dentro de texto         |

- O texto é um verbo: "Nova conta", "Salvar", "Marcar como paga".
- Carregando: desabilitado, com `spinner`, sem mudar o texto.
- Só ícone: exige `aria-label`.
- No celular, área de toque de pelo menos 44 px.

## Componentes do projeto (`shared/components/`)

| Componente           | Responsabilidade                                     | Entradas                               |
| -------------------- | ---------------------------------------------------- | -------------------------------------- |
| `app-brand`          | Marca: símbolo "anel em dia" e o nome "organization" | —                                      |
| `app-status-badge`   | Selo da situação                                     | `status`: `paid`, `pending`, `overdue` |
| `app-money`          | Valor em reais                                       | `cents`: inteiro                       |
| `app-due-date`       | Vencimento formatado                                 | `date`: `AAAA-MM-DD`                   |
| `app-summary-card`   | Indicador (rótulo e valor)                           | `label`, `cents`, `tone`               |
| `app-status-chart`   | Pago, a vencer e atrasado do mês numa barra          | `totals`: centavos por situação        |
| `app-monthly-chart`  | Total por mês em colunas                             | `totals`: lista de `{ month, cents }`  |
| `app-page-header`    | Título, subtítulo e ação principal                   | `heading`, `subtitle`, ação            |
| `app-access-card`    | Cartão centralizado das telas sem sessão             | `heading`, `description`, conteúdo     |
| `app-loading`        | Esqueleto enquanto a tela carrega                    | —                                      |
| `app-load-error`     | Falha ao carregar, com "Tentar de novo"              | `message`, evento `retry`              |
| `app-empty-state`    | Lista vazia                                          | `message`, ação                        |
| `app-shell`          | Rota pai das telas com sessão: menu, avatar e saída  | tela no `router-outlet`                |
| `app-confirm-delete` | Excluir com confirmação (`alert-dialog`)             | `name`, `warning`, evento `confirmed`  |
| `app-user-menu`      | Avatar com o menu do perfil e do tema                | —                                      |
| `app-infinite-list`  | Lista com rolagem própria, carregada aos poucos      | `label`, `shown`, `total`, `hasMore`, `loadingMore`, `failure`, evento `more` |

## Selo de situação

| Situação | Texto      | Cores                                   | Ícone Lucide          |
| -------- | ---------- | --------------------------------------- | --------------------- |
| Paga     | "Paga"     | `success` sobre `success-muted`         | `lucideCheck`         |
| Pendente | "Pendente" | `warning` sobre `warning-muted`         | `lucideClock`         |
| Atrasada | "Atrasada" | `destructive` sobre `destructive-muted` | `lucideTriangleAlert` |

"Atrasada" não é gravada no banco: é pendente com vencimento anterior a hoje (`America/Sao_Paulo`). Conta que vence hoje continua "Pendente", com o texto "Vence hoje".

## Estados obrigatórios

Todo componente interativo define: normal, cursor sobre, foco visível, pressionado, desabilitado e, quando fizer sentido, carregando e erro.
