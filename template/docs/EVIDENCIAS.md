# Evidências da avaliação MongoDB

- **Nome:** preencher
- **Turma:** DSM — 3º semestre
- **Data:** 30/11/2026

## API e consultas

Coleção: `postman/avaliacao-mongodb.postman_collection.json`. **Execução pendente:** falta configurar um MongoDB de teste e rodar a coleção.

- Endpoints: `GET /api/health`, `GET /api/categories`, `POST /api/products`, `GET /api/products`, `GET /api/products/:id`, `PATCH /api/products/:id`, `DELETE /api/products/:id`, `GET /api/reports/stock-by-category`.
- Consultas da coleção: `ativo=true`, `precoMaiorQue=100`, `estoqueMax=10`, `precoMin=100&precoMax=500`, `termo=usb`, combinações `modo=e/ou`, `descricaoExiste=true/false` e paginação (`limit=5` e `limit=100`).
- **Resultados HTTP observados:** preencher após executar a coleção.

## Aggregation e explain

- **Resultado observado de `/api/reports/stock-by-category`:** preencher após executar.
- Consulta no `mongosh`: `db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain("executionStats")`.
- `executionTimeMillis`: preencher; `totalDocsExamined`: preencher; `totalKeysExamined`: preencher; plano/estágio: preencher.

## Backup e restauração (banco de teste)

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/avaliacao_nosql_dsm"
mongodump --uri="$env:MONGODB_URI" --out="./backup"
mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" "./backup/avaliacao_nosql_dsm"
```

- **Confirmação da restauração:** preencher após verificar coleções e documentos em `avaliacao_nosql_dsm_restore`.
