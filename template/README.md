# Avaliação prática MongoDB DSM

API REST de catálogo de produtos e categorias em Node.js, TypeScript, Express, Mongoose e MongoDB, seguindo a estrutura MVC do template do professor.

## Preparação
1. Requer Node.js 20+ e MongoDB local ou Atlas.
2. Copie `.env.example` para `.env` e configure `MONGODB_URI`.
3. Execute `npm install`.
4. Execute `npm run seed` somente em banco de teste (apaga as coleções products e categories).
5. Execute `npm run dev`.
6. Teste `GET http://localhost:3000/api/health`.

## Recursos implementados

- Validações e índices para `Product`.
- CRUD de produtos; exclusão lógica com `ativo=false`.
- Filtros permitidos, paginação estável e limite máximo de 50.
- Atualização com `$set` e `$inc`, protegendo o estoque contra valores negativos.
- Relatório de estoque por categoria via Aggregation Framework.
- Health check, Helmet, CORS, logging e tratamento seguro de erros.

Consulte `docs/` para modelagem, endpoints, evidências e roteiro de segurança/backup. Importe `postman/avaliacao-mongodb.postman_collection.json` no Postman.

**Atenção:** `npm run seed` apaga as coleções `products` e `categories` do banco configurado. Use somente banco de teste. Nunca versione `.env`, credenciais ou dumps.
