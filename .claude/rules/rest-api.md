---
paths:
  - "organization-api/src/**/*.controller.ts"
  - "organization-api/src/**/*.dto.ts"
---

# Convenções REST

Os caminhos abaixo vêm depois do prefixo global `/api` (ex.: `/api/bills`), configurado em `organization-api/src/app.setup.ts`.

- Recursos no plural, em inglês e kebab-case: `/bills`, `/bills/:id`, `/categories`.
- `GET` lê, `POST` cria, `PATCH` altera parcialmente, `PUT` substitui, `DELETE` remove.
- Status: 200 leitura e alteração; 201 criação; 204 sem corpo; 400 entrada inválida; 401 não autenticado; 404 inexistente; 409 conflito.
- Recurso de outro usuário responde 404, para não revelar que existe.
- Ações sobre um recurso são alteração de estado (`PATCH /bills/:id`), não verbos na URL.
- Filtros e paginação vão na query string: `/bills?month=2027-01&status=pending`.
- Toda lista que cresce com o uso é paginada (`?page=&limit=` → `{ items, page, limit, total }`), com ordem determinística. Nunca devolva tudo. Siga [docs/pagination.md](../../docs/pagination.md).
- A entrada é validada por DTO; a resposta nunca expõe hash de senha nem tokens.
- Controller não contém regra de negócio.
