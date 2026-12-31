# Listas paginadas

Padrão de toda lista que cresce com o uso. Vale para as próximas.

## Contrato

Pedido: `GET /api/<recurso>?page=1&limit=20`, mais os filtros do recurso.

| Parâmetro | Regra |
|---|---|
| `page` | inteiro, a partir de 1 (até 1.000.000); padrão 1 |
| `limit` | inteiro de 1 a 100; padrão 20 |

Resposta:

```json
{ "items": [], "page": 1, "limit": 20, "total": 57 }
```

- `total` conta todos os itens do filtro, não só os da página. Há mais quando `page * limit < total`.
- Página além do fim responde `200` com `items` vazio.
- Valor fora da regra responde `400`.

## Regras

- **A ordem é determinística**, com `id` como último critério. Sem isso, itens empatados repetem ou somem entre páginas.
- **Filtro e ordenação são da API.** O front nunca filtra nem ordena uma página: faltariam os itens das outras.
- **Totais e somas também**: não se calcula no front a partir de uma lista paginada.
- **Campo de seleção não usa a lista paginada.** Crie `GET /<recurso>/options`, só com o necessário, para um recurso com limite de negócio (categorias: 100 por pessoa).
- **Resumo com uma lista curta** (dashboard) traz um limite fixo e a contagem (`overdue` e `overdueCount`).

Usamos número de página (`OFFSET`), e não cursor: o volume de uma pessoa é pequeno e o código fica mais simples. Se um dia uma lista tiver dezenas de milhares de itens, reavaliar.

## Próxima lista, passo a passo

### API

Modelo: `modules/bills/`.

1. DTO da query: `extends PageQueryDto` (`core/pagination/page-query.dto.ts`). Sem filtros, use o `PageQueryDto` direto.
2. Service: recebe `PageRequest` e devolve `[itens, total]`, com `findAndCount` ou `getManyAndCount` e `pageWindow(page)`. O filtro por `userId` continua obrigatório.
3. Controller: responde com `paginated(resultado, query, XResponseDto.from)` (embrulhe o `from` numa arrow function) e documenta com `@ApiPaginatedResponse(XResponseDto)`.
4. Testes: limites de `page` e `limit`, ordem entre páginas com empate, total com filtro e isolamento entre usuários.
5. Registre em [api-endpoints.md](api-endpoints.md).

### Front

Modelo: `modules/categories/` (simples) e `modules/bills/` (com filtros).

1. Service: `list(..., { page, limit }: PageRequest): Observable<Page<T>>`.
2. Tela: `pagedList(query, fetch)` (`core/services/paged-list.ts`). `query` lê os signals dos filtros; quando mudam, a lista volta à primeira página.
3. Template: `app-infinite-list` em volta do `<ul>`, com `failed`, `loading` e vazio tratados antes.
4. No componente, `host: { 'data-fill-screen': '' }`, para a tela ter a altura da janela e só a lista rolar.
5. Depois de criar, alterar ou excluir, chame `reload()`: ele busca de novo as páginas já carregadas.
6. API simulada dos testes: use `pageOf` (`src/testing/page-of.ts`).
