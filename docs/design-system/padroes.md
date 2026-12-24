# Padrões

## Formatos

| Dado | Exibição | Observação |
|---|---|---|
| Dinheiro | `R$ 1.234,56` | Vem em centavos; formatar só na tela |
| Vencimento | `28/12` no ano atual, `28/12/2027` fora dele | Nunca `new Date('AAAA-MM-DD')` |
| Mês | "Dezembro de 2026" | |
| Parcela | "Notebook (4/12)" | |
| Relativo | "Vence hoje", "Vence amanhã", "Atrasada há 3 dias" | Complementa a data, não substitui |

## Layout responsivo

| Faixa | Navegação | Lista de contas | Formulário | Resumo |
|---|---|---|---|---|
| até 767 px | Barra inferior | Cartões empilhados | `sheet` de baixo | 2 colunas |
| 768 a 1023 px | Barra inferior | Tabela reduzida | `dialog` | 2 colunas |
| 1024 px ou mais | Menu lateral | Tabela completa | `dialog` | 4 colunas |

- Conteúdo com largura máxima de 1200 px.
- Sem rolagem horizontal na página.
- No celular, "Nova conta" fica fixa acima da barra inferior.

## Formulários

- Uma coluna. Rótulo sempre visível; `placeholder` não substitui rótulo.
- Campos opcionais são marcados com "(opcional)".
- Validar ao sair do campo e ao enviar. A mensagem fica abaixo do campo e diz como corrigir.
- Em erro de envio, manter o que foi digitado e levar o foco ao primeiro campo inválido.
- Teclado numérico no valor (`inputmode="numeric"`).

## Estados da tela

| Estado | O que mostrar |
|---|---|
| Carregando | `skeleton` com o formato do conteúdo |
| Vazio | `app-empty-state`: o que houve e a próxima ação |
| Vazio por filtro | "Nenhuma conta com esses filtros" e "Limpar filtros" |
| Erro | `alert` com mensagem simples e "Tentar de novo" |
| Sucesso | `sonner` curto ("Conta salva") |

## Ações sobre contas

- **Marcar como paga:** um toque, sem confirmação, com "Desfazer" no aviso.
- **Excluir:** sempre com `alert-dialog`, dizendo o que será apagado.
- **Fixa ou parcelada:** perguntar se vale para "Só esta" ou "Esta e as próximas".

## Texto

- Português do Brasil, direto, em "você".
- Frases com inicial maiúscula apenas na primeira palavra ("Nova conta").
- Mensagem de erro sem código técnico.
