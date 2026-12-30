# Design system do Organization

Direção escolhida: **B · Índigo** — visual de fintech, roxo como cor de ação, números em destaque.

> **Situação:** aplicado no front (fases 01 a 08), com dados simulados. Ainda não conferido no navegador pela [lista de acessibilidade](acessibilidade.md#conferir-antes-de-encerrar-uma-tela).

## Documentos

| Arquivo | Conteúdo |
|---|---|
| [tokens.md](tokens.md) | Cores (claro e escuro), fonte, espaçamento, raios, sombras, movimento |
| [componentes.md](componentes.md) | Componentes, variantes e estados |
| [movimento.md](movimento.md) | Animações: princípios, durações, receitas e ideias |
| [padroes.md](padroes.md) | Formatos, layout responsivo, formulários, carregamento, vazios e erros |
| [acessibilidade.md](acessibilidade.md) | Requisitos mínimos e lista de conferência |
| [telas.md](telas.md) | Estrutura de cada tela |

Referência visual: [prévia das três direções](https://claude.ai/artifact/HekPan1AZz2HZkgkvb62KX) (privada; a linha "B" é a escolhida). A prévia é um rascunho: em caso de diferença, valem estes documentos.

## Base técnica

| Item | Escolha |
|---|---|
| Framework | Angular 22 |
| Componentes | spartan-ng (`brain` para comportamento, `helm` para estilo) |
| Estilos | Tailwind CSS 4 |
| Ícones | Lucide, via `ng-icon` |
| Fonte | Geist, servida pelo próprio projeto (`@fontsource-variable/geist`) |
| Temas | Claro e escuro |

## Princípios

1. **O que exige ação aparece primeiro.** Atrasadas no topo, depois o que vence em breve.
2. **O valor é o protagonista.** Números grandes, alinhados e fáceis de comparar.
3. **Cor tem significado.** Roxo é ação; verde, âmbar e vermelho são situação. Não usar como enfeite.
4. **Funciona no celular.** Desenhar primeiro para 360 px e depois ampliar.
5. **Sem surpresa.** A mesma ação tem o mesmo nome, lugar e aparência em todas as telas.

## Como usar

- Precisa de um componente? Veja [componentes.md](componentes.md) antes de criar um.
- Precisa de uma cor ou medida nova? Adicione o token em [tokens.md](tokens.md) e no CSS global, depois use.
- Mudou o design no código? Atualize o documento no mesmo commit.
