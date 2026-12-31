# Telas

Os detalhes de cada tela são revisados no início da fase correspondente do [plano](../project-plan.md). As fases abaixo são as do front.

## Estrutura comum

- **Sem sessão:** cartão centralizado com o nome do produto.
- **Com sessão, computador:** menu lateral (Dashboard, Cadastrar débito, Contas e Categorias), no rodapé do menu, na mesma linha, o avatar à esquerda (com o menu do perfil e do tema) e a saída à direita.
- **Com sessão, celular:** os mesmos itens na barra inferior; avatar e saída no topo.

## Fluxo de telas

```mermaid
flowchart TD
    login["Entrar"]
    register["Criar conta"]
    forgot["Recuperar senha (modal)"]
    email["E-mail com o link"]
    password["Nova senha"]
    dashboard["Dashboard"]
    debt["Cadastrar / editar débito"]
    bills["Contas"]
    categories["Categorias"]
    profile["Meu perfil"]

    login -->|Criar conta| register
    login -->|Esqueci a senha| forgot
    register --> email
    forgot --> email
    email --> password
    password --> login
    login -->|login correto| dashboard
    dashboard -->|menu| debt
    debt -->|Salvar ou Cancelar| bills
    dashboard -->|menu| bills
    dashboard -->|menu| categories
    bills -->|Nova conta ou Editar| debt
    dashboard -->|avatar| profile
    dashboard -->|Sair| login
```

- Depois do login, a pessoa vai sempre para o **Dashboard**.
- Quem já tem sessão e abre Entrar ou Criar conta vai para o Dashboard; sem sessão, o Dashboard leva a Entrar.
- **Cadastrar débito** é aberta pelo menu ou por "Nova conta". Ao salvar, a pessoa vai para Contas, no mês do vencimento.
- O menu leva a qualquer tela com sessão a partir de qualquer outra.

## Fase 02 — Acesso

| Tela | Conteúdo | Ação principal |
|---|---|---|
| Entrar | E-mail, senha, "Esqueci a senha", "Criar conta" | Entrar |
| Criar conta | Nome, sobrenome e e-mail | Criar conta |
| Recuperar senha (modal na tela Entrar) | E-mail; a resposta é a mesma exista ou não a conta | Enviar link |
| Nova senha | Senha nova, com as regras visíveis | Salvar senha |

A tela **Nova senha** é aberta pelo link do e-mail, tanto na [criação de conta](../project-plan.md#criação-de-conta) quanto na recuperação de senha.

## Fase 03 — Layout e menu

Veja a [estrutura comum](#estrutura-comum).

## Fase 04 — Cadastrar débito

**Nova conta / editar:** descrição, valor, vencimento, categoria (opcional).

## Fase 05 — Contas

1. Cabeçalho: mês com setas para trocar, "Nova conta".
2. Filtros: situação e categoria.
3. Lista ordenada: atrasadas, pendentes por vencimento, pagas. A paga mostra "Paga em 10/06/2026 às 14:30 · PIX · Nubank".
4. Linha: descrição, categoria, vencimento, situação, valor e ações.
5. A lista [rola por dentro](padroes.md#listas-longas), 20 contas por vez.

## Fase 06 — Meu perfil

### Meu perfil

O **avatar** (círculo com as iniciais), visível em todas as telas com sessão, abre um menu com **Meu perfil** e a escolha do **tema** (Sistema, Claro, Escuro). Não há item no menu principal.

| Cartão | Conteúdo | Ação |
|---|---|---|
| Seus dados | Nome e sobrenome editáveis; e-mail só para leitura | Salvar dados |
| Modal "Alterar senha" | Senha atual, senha nova (mínimo de 8 caracteres) e repetição | Alterar senha |

O botão **Alterar senha** (`outline`), abaixo do cartão, abre o modal. Os dados do perfil e a senha são salvos separadamente.

## Fase 07 — Categorias

Lista com nome e ações de criar, renomear e excluir. A lista [rola por dentro](padroes.md#listas-longas). Até 100 categorias por pessoa.

## Fase 08 — Dashboard

### Home (dashboard)

Primeira tela depois do login. No menu, é o item "Dashboard".

1. Quatro indicadores: **Total do mês**, **Pago**, **A vencer** (pendentes não atrasadas) e **Atrasado**.
2. Gráficos, lado a lado em telas largas e empilhados nas demais: **Situação do mês** (barra com pago, a vencer e atrasado) e **Últimos 6 meses** (colunas com o total de cada mês).
3. Contas atrasadas dos últimos 6 meses, quando houver: as 5 mais antigas, o total no título e, havendo mais, "Ver em Contas" (abre o mês da mais antiga, filtrado por atrasadas).
4. Próximos vencimentos: até 5, do mês atual e do seguinte.
