# Padrões

## Formatos

| Dado | Exibição | Observação |
|---|---|---|
| Dinheiro | `R$ 1.234,56` | Vem em centavos; formatar só na tela |
| Vencimento | `28/12/2026` | Nunca `new Date('AAAA-MM-DD')` |
| Mês | "Dezembro de 2026" | |
| Parcela | "Notebook (4/12)" | |
| Vence hoje | "Vence hoje", no selo | Complementa a data, não substitui |

## Layout responsivo

| Faixa | Navegação | Lista de contas | Formulário | Resumo |
|---|---|---|---|---|
| até 1023 px | Barra inferior | Cartões empilhados | Tela própria | 2 colunas |
| 1024 a 1279 px | Menu lateral | Cartões empilhados | Tela própria | 2 colunas |
| 1280 px ou mais | Menu lateral | Cartões empilhados | Tela própria | 4 colunas |

- A lista de contas usa cartões em todas as faixas, sem tabela. O formulário de conta é uma tela própria (Cadastrar débito), não `sheet` nem `dialog`.
- Conteúdo com largura máxima de 1200 px, centralizado.
- Todas as telas ganham um atalho "Ir para o conteúdo", que é o primeiro foco com teclado.
- Sem rolagem horizontal na página.

## Listas longas

Em Contas e Categorias a tela tem a altura da janela: cabeçalho e filtros ficam parados e **só a lista rola** (`app-infinite-list`). Em tela baixa (celular deitado), a lista mantém uma altura mínima e o conteúdo rola.

- Chegam 20 itens por vez. Os próximos vêm sozinhos perto do fim; o botão "Carregar mais" serve ao teclado e para tentar de novo.
- Abaixo da lista: "Mostrando 20 de 57".
- Falha ao carregar mais: mensagem junto do botão, sem apagar o que já está na tela.
- Mudar o mês ou o filtro volta ao topo. Pagar, excluir ou renomear mantém o que já foi carregado.

A regra técnica está em [paginação](../pagination.md).

## Formulários

- Uma coluna. Rótulo sempre visível; `placeholder` não substitui rótulo.
- Campos opcionais são marcados com "(opcional)".
- Validar ao sair do campo e ao enviar. A mensagem fica abaixo do campo e diz como corrigir.
- A mensagem surge aos poucos, abrindo o próprio espaço, e a borda muda de cor com transição ([movimento](movimento.md)).
- Em erro de envio, manter o que foi digitado e levar o foco ao primeiro campo inválido.
- Teclado numérico no valor (`inputmode="numeric"`).

## Estados da tela

| Estado | O que mostrar |
|---|---|
| Abrindo o app | `spinner` e "Carregando…" no centro, até a primeira tela abrir |
| Trocando de tela | Barra fina no topo, só se passar de 200 ms; a tela atual continua visível |
| Carregando | `app-loading` (esqueleto) |
| Enviando | `spinner` no botão, desabilitado, com o mesmo texto |
| Vazio | `app-empty-state`: o que houve e a próxima ação |
| Vazio por filtro | "Nenhuma conta com esses filtros" e "Limpar filtros" |
| Erro ao carregar | `app-load-error`: mensagem simples e "Tentar de novo" |
| Erro numa ação | Mensagem na própria tela (`role="alert"`) |

## Ações sobre contas

- **Marcar como paga:** abre um `dialog` com data e hora (já com o momento atual), forma de pagamento e banco; "Desmarcar" volta atrás e apaga esses dados.
- **Excluir:** sempre com `alert-dialog`, dizendo o que será apagado.
- **Fixa ou parcelada:** perguntar se vale para "Só esta" ou "Esta e as próximas".

## Texto

- Português do Brasil, direto, em "você".
- Frases com inicial maiúscula apenas na primeira palavra ("Nova conta").
- Mensagem de erro sem código técnico.
