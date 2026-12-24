# Acessibilidade

Alvo: WCAG 2.2 nível AA.

## Regras

- Contraste de 4,5:1 para texto e 3:1 para texto grande, ícones e contorno de campo. A paleta de [tokens.md](tokens.md) atende nos pares de texto e de campo; uma cor nova precisa ser conferida.
- Cor nunca é o único sinal: a situação tem texto.
- Tudo funciona por teclado, com foco visível (`ring`).
- `button` para ação, `a` para navegação.
- Todo campo tem `<label>`; o erro é ligado por `aria-describedby`.
- Modal e `sheet` prendem o foco e o devolvem ao fechar.
- Área de toque de pelo menos 44 px no celular.
- Animações respeitam `prefers-reduced-motion`.

## Conferir antes de encerrar uma tela

- [ ] Claro e escuro
- [ ] 360 px, 768 px e 1280 px
- [ ] Só com o teclado
- [ ] Zoom de 200%
- [ ] Carregando, vazio e erro
