# Evidências da avaliação MongoDB

- **Nome:** Guilherme Henrique de Oliveira
- **Turma:** DSM — 3º semestre
- **Data:** 30/11/2026

## API e consultas

Coleção executada: `postman/avaliacao-mongodb.postman_collection.json`, contra `http://localhost:3000` e MongoDB local de teste `avaliacao_nosql_dsm`.

- Endpoints testados: `GET /api/health`, `GET /api/categories`, `POST /api/products`, `GET /api/products/:id`, `GET /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id` e `GET /api/reports/stock-by-category`.
- Consultas: `ativo=true`, `precoMaiorQue=10` (`$gt`), `estoqueMax=10` (`$lte` em `quantidadeEstoque`), intervalo `precoMin=10&precoMax=100`, regex sem diferenciar maiúsculas/minúsculas (`termo=usb`), combinações `$and`/`$or`, `$exists` com e sem descrição e paginação `limit=5`/`limit=100` (limitado a 50).
- Resultado Postman: 25 requisições, 59 asserções aprovadas e 0 falhas (Postman CLI; execução local, sem publicação na nuvem).

## Aggregation e explain

- Resultado observado: Armazenamento — 3 produtos, 91 unidades, R$ 18.380,00; Informática — 3, 16, R$ 66.500,00; Periféricos — 3, 62, R$ 14.959,00; Áudio — 3, 46, R$ 6.947,50.
- Pipeline: `$match` considera produtos ativos; `$group` agrupa por categoria e calcula contagem, unidades e valor (`preco × quantidadeEstoque`); `$lookup`/`$unwind` recuperam os dados da categoria; `$project` escolhe e formata os campos; `$sort` ordena pelo nome da categoria.
- Explain executado no `mongosh`: `db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain("executionStats")`.
- Resultado observado: `executionTimeMillis=0`, `totalDocsExamined=6`, `totalKeysExamined=6`; plano `IXSCAN` no índice `ativo_1_preco_1`, seguido de `FETCH`. O índice composto atende igualdade em `ativo` e intervalo em `preco`, reduzindo a leitura em relação a examinar toda a coleção.

## Backup e restauração

Comandos executados no banco local de teste:

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/avaliacao_nosql_dsm"
mongodump --uri="$env:MONGODB_URI" --out="./backup"
mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" --nsInclude="avaliacao_nosql_dsm.*" --nsFrom="avaliacao_nosql_dsm.*" --nsTo="avaliacao_nosql_dsm_restore.*" ./backup/avaliacao_nosql_dsm
```

- Resultado observado: backup de 17 produtos e 4 categorias; restauração em `avaliacao_nosql_dsm_restore` concluída com 21 documentos, 0 falhas; as duas coleções e os índices foram conferidos.
