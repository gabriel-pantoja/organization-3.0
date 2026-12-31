# Movimento

Tudo que for implementado no front tem animação. Ao criar ou mudar uma tela ou um componente, defina como ele **entra**, **sai** e **responde à interação**.

## Princípios

1. **Curto e discreto.** Percebe-se a suavidade sem esperar por ela.
2. **Não atrapalha.** Nunca atrasa o clique, o foco nem a digitação.
3. **Prefira `opacity`, `translate` e `transform`.** Animar altura ou margem só quando for preciso para a tela não pular.
4. **Respeita "reduzir movimento".** A regra global em `src/styles.css` zera as durações; o que ela não alcança (view transitions, animação por script) precisa conferir `prefers-reduced-motion`.
5. **CSS e Angular.** `animate.enter`, `animate.leave` e view transitions. Biblioteca nova só com autorização; nada de `@angular/animations` (descontinuado).

## Durações

| Uso | Duração | Token |
|---|---|---|
| Entrada (conteúdo, modal, erro) | 200 ms | `--motion-enter` |
| Saída | 150 ms | `--motion-exit` |
| Cor, borda e opacidade no cursor e no foco | 150 ms | |

## Receitas

| Situação | Como fazer |
|---|---|
| Conteúdo que aparece (depois do carregamento, `@if`) | `animate.enter="fade-in"` |
| Item de lista | `animate.enter="fade-in"` e `animate.leave="list-leave"` no `<li>` |
| Próxima página de uma lista | Os itens novos entram com `fade-in`; a área do botão "Carregar mais" também |
| Erro de campo | Automático no `hlm-field-error` |
| Falha de uma ação | Automático em `<p role="alert">` que fica vazio sem falha |
| Modal | Automático no `hlm-dialog` e no `hlm-alert-dialog`: sobe do centro com fade |
| Troca de tela | Automático (`withViewTransitions` em `app.config.ts`) |
| Linha clicável | `transition-colors`, com `hover:` e `active:` |
| Botão | Já vem no `hlmBtn` |

O que não é clicável não reage ao cursor, para não parecer botão.

Os testes rodam com as animações do Angular desligadas (padrão do `TestBed`). O resultado visual se confere no navegador.

## Ideias para depois

Nenhuma está implementada.

| Ideia | Onde | Esforço |
|---|---|---|
| Cartão de acesso surge subindo | Login, cadastro, senha nova | Baixo |
| Cartões de resumo entram em sequência | Início | Baixo |
| Brilho no esqueleto em vez de pulsar (`shimmer` do preset do spartan) | Carregando | Baixo |
| Valores contam até o total | Início | Médio |
| Gráficos crescem ao aparecer | Início | Médio |
| Selo vira "Paga" com um check | Contas | Médio |
| Mês anterior e próximo deslizam para o lado certo | Contas | Médio |
| Vizinhos deslizam ao excluir um item | Contas, Categorias | Médio |
| Indicador desliza entre os itens do menu | Menu lateral e barra inferior | Médio |
| Troca de tema com transição | Menu do usuário | Médio |
| Aviso "Conta salva" que entra e sai sozinho | Após salvar, pagar, excluir | Alto (componente novo) |
