# Tokens

Os nomes seguem o tema do spartan-ng. Este documento é a referência; o CSS abaixo vai para o arquivo global de estilos (`src/styles.css`).

## Cores

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `background` | `#F5F5FA` | `#0E0E14` | Fundo da página |
| `foreground` | `#17162B` | `#EDECF7` | Texto principal |
| `card`, `popover` | `#FFFFFF` | `#17171F` | Superfícies |
| `primary` | `#5B45D9` | `#A594FF` | Ação principal, link, item ativo |
| `primary-foreground` | `#FFFFFF` | `#17103F` | Texto sobre `primary` |
| `secondary`, `muted` | `#EEEDF6` | `#22222D` | Botão secundário, fundo discreto |
| `muted-foreground` | `#585773` | `#A09FB8` | Texto de apoio |
| `accent` | `#ECE9FD` | `#27224A` | Realce de item selecionado ou sob o cursor |
| `border` | `#E3E2EF` | `#2A2A38` | Divisórias e contorno de cartão (decorativo) |
| `input` | `#85849F` | `#6B6A85` | Contorno de campo (contraste mínimo de 3:1) |
| `success` / `success-muted` | `#17663A` / `#E3F4E9` | `#7FD8A0` / `#12321F` | Paga |
| `warning` / `warning-muted` | `#854D0E` / `#FDF0D5` | `#F2C56B` / `#362A10` | Pendente, a vencer |
| `destructive` / `destructive-muted` | `#B42318` / `#FDE8E6` | `#FF9C91` / `#3B1B18` | Atrasada, erro, excluir |

`success`, `warning` e os tons `-muted` de situação são tokens do projeto, além dos que o spartan traz.

## CSS

```css
@custom-variant dark (&:where(.dark, .dark *));

:root {
  color-scheme: light;
  --radius: 0.75rem;

  --background: #f5f5fa;
  --foreground: #17162b;
  --card: #ffffff;
  --card-foreground: #17162b;
  --popover: #ffffff;
  --popover-foreground: #17162b;
  --primary: #5b45d9;
  --primary-foreground: #ffffff;
  --secondary: #eeedf6;
  --secondary-foreground: #17162b;
  --muted: #eeedf6;
  --muted-foreground: #585773;
  --accent: #ece9fd;
  --accent-foreground: #17162b;
  --border: #e3e2ef;
  --input: #85849f;
  --ring: #5b45d9;

  --success: #17663a;
  --success-muted: #e3f4e9;
  --warning: #854d0e;
  --warning-muted: #fdf0d5;
  --destructive: #b42318;
  --destructive-muted: #fde8e6;

  --chart-1: #5b45d9;
  --chart-2: #c2580a;
  --chart-3: #0f8a6d;
  --chart-4: #2b6cb0;
  --chart-5: #b83280;

  --sidebar: #ffffff;
  --sidebar-foreground: #17162b;
  --sidebar-primary: #5b45d9;
  --sidebar-primary-foreground: #ffffff;
  --sidebar-accent: #ece9fd;
  --sidebar-accent-foreground: #17162b;
  --sidebar-border: #e3e2ef;
  --sidebar-ring: #5b45d9;
}

.dark {
  color-scheme: dark;

  --background: #0e0e14;
  --foreground: #edecf7;
  --card: #17171f;
  --card-foreground: #edecf7;
  --popover: #17171f;
  --popover-foreground: #edecf7;
  --primary: #a594ff;
  --primary-foreground: #17103f;
  --secondary: #22222d;
  --secondary-foreground: #edecf7;
  --muted: #22222d;
  --muted-foreground: #a09fb8;
  --accent: #27224a;
  --accent-foreground: #edecf7;
  --border: #2a2a38;
  --input: #6b6a85;
  --ring: #a594ff;

  --success: #7fd8a0;
  --success-muted: #12321f;
  --warning: #f2c56b;
  --warning-muted: #362a10;
  --destructive: #ff9c91;
  --destructive-muted: #3b1b18;

  --chart-1: #8b78f0;
  --chart-2: #d9661f;
  --chart-3: #1f9e80;
  --chart-4: #3b82d0;
  --chart-5: #d0569c;

  --sidebar: #17171f;
  --sidebar-foreground: #edecf7;
  --sidebar-primary: #a594ff;
  --sidebar-primary-foreground: #17103f;
  --sidebar-accent: #27224a;
  --sidebar-accent-foreground: #edecf7;
  --sidebar-border: #2a2a38;
  --sidebar-ring: #a594ff;
}

@theme inline {
  --font-sans: 'Geist Variable', system-ui, sans-serif;
  --color-success: var(--success);
  --color-success-muted: var(--success-muted);
  --color-warning: var(--warning);
  --color-warning-muted: var(--warning-muted);
  --color-destructive-muted: var(--destructive-muted);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
}
```

Os demais mapeamentos (`--color-background`, `--color-primary` etc.) vêm do preset do spartan, criado pelo `init`. Os tokens `chart-1` a `chart-5` são as séries dos gráficos, nesta ordem (conferida para daltonismo). Gráfico de situação usa `success`, `warning` e `destructive`, sempre com ícone e texto na legenda.

## Tipografia

Fonte **Geist**. Valores e datas em coluna usam `tabular-nums`.

| Papel | Classes | Tamanho |
|---|---|---|
| Valor em destaque | `text-3xl font-bold tabular-nums` | 30 px |
| Título de tela | `text-2xl font-bold` (celular: `text-xl`) | 24 / 20 px |
| Título de seção | `text-lg font-semibold` | 18 px |
| Corpo | `text-sm` | 14 px |
| Campo no celular | `text-base` | 16 px (evita o zoom automático no iOS) |
| Legenda e selo | `text-xs font-medium` | 12 px |

Nada abaixo de 12 px.

## Espaçamento, raios e sombras

- **Espaçamento:** escala do Tailwind (base de 4 px). Usar 1, 2, 3, 4, 6, 8 e 12. Entre irmãos, `gap`.
- **Margem da página:** `p-4` no celular, `p-8` a partir de `lg`.
- **Raios:** derivados de `--radius` (12 px). Selos usam `rounded-full`.
- **Sombras:** cartões usam só borda. Sombra apenas no que flutua (menu, popover, modal).

## Movimento

- Entrada em 200 ms (`--motion-enter`) e saída em 150 ms (`--motion-exit`).
- Cor, borda e opacidade no cursor e no foco: 150 ms.
- Respeitar `prefers-reduced-motion`.
- Onde cada animação se aplica (modal, erro, troca de tela, listas): [movimento.md](movimento.md).

## Tema

- Três opções: **Sistema** (padrão), **Claro** e **Escuro**.
- A classe `dark` vai no `<html>`. A escolha fica em `localStorage`.
- A classe é aplicada antes de o Angular iniciar, para a tela não piscar.
