# Componentes

A base vem do spartan-ng e fica no repositório, podendo ser ajustada. Adicione só o que for usar:

```bash
ng g @spartan-ng/cli:ui button
```

## Do spartan

| Componente | Uso no Organization |
|---|---|
| `button` | Ações |
| `field`, `input`, `label` | Formulários |
| `select` | Categoria, situação, tipo de conta |
| `date-picker`, `calendar` | Vencimento e data do pagamento |
| `checkbox`, `radio-group`, `switch` | Opções |
| `card` | Agrupamento de conteúdo |
| `table` | Lista de contas no computador |
| `badge` | Situação |
| `dialog` | Formulário de conta no computador |
| `sheet` | Formulário e filtros no celular |
| `alert-dialog` | Confirmar exclusão |
| `dropdown-menu` | Ações da linha |
| `sidebar` | Navegação no computador |
| `sonner` | Avisos de sucesso e erro |
| `alert`, `skeleton`, `spinner`, `empty` | Estados da tela |

## Botão

| Variante | Quando |
|---|---|
| `default` | Ação principal. **Uma por tela.** |
| `outline` | Ação secundária |
| `ghost` | Ação em linha de lista, ícone |
| `destructive` | Excluir, sempre com confirmação |
| `link` | Navegação dentro de texto |

- O texto é um verbo: "Nova conta", "Salvar", "Marcar como paga".
- Carregando: desabilitado, com `spinner`, sem mudar o texto.
- Só ícone: exige `aria-label`.
- No celular, área de toque de pelo menos 44 px.

## Componentes do projeto (`shared/`)

| Componente | Responsabilidade | Entradas |
|---|---|---|
| `app-status-badge` | Selo da situação | `status`: `paid`, `pending`, `overdue` |
| `app-money` | Valor em reais | `cents`: inteiro |
| `app-due-date` | Vencimento formatado | `date`: `AAAA-MM-DD` |
| `app-summary-card` | Indicador (rótulo e valor) | `label`, `cents`, `tone` |
| `app-money-input` | Campo de valor em centavos | controle de formulário |
| `app-page-header` | Título, subtítulo e ação principal | `title`, `subtitle` |
| `app-empty-state` | Lista vazia com ação | `title`, `description`, ação |
| `app-theme-toggle` | Sistema, claro, escuro | — |

## Selo de situação

| Situação | Texto | Cores | Ícone Lucide |
|---|---|---|---|
| Paga | "Paga" | `success` sobre `success-muted` | `lucideCheck` |
| Pendente | "Pendente" | `warning` sobre `warning-muted` | `lucideClock` |
| Atrasada | "Atrasada" | `destructive` sobre `destructive-muted` | `lucideTriangleAlert` |

"Atrasada" não é gravada no banco: é pendente com vencimento anterior a hoje (`America/Sao_Paulo`). Conta que vence hoje continua "Pendente", com o texto "Vence hoje".

## Estados obrigatórios

Todo componente interativo define: normal, cursor sobre, foco visível, pressionado, desabilitado e, quando fizer sentido, carregando e erro.
