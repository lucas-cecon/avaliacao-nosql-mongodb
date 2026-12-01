# Evidências da avaliação MongoDB

- **Aluno:** Guilherme Henrique de Oliveira
- **Turma:** DSM — 3º semestre
- **Data da execução:** 30/11/2026
- **Repositório:** [avaliacao-nosql-mongodb](https://github.com/lucas-cecon/avaliacao-nosql-mongodb), branch `trabalho-mongodb`.

## API e consultas

A coleção `postman/avaliacao-mongodb.postman_collection.json` foi executada com Postman CLI contra `http://localhost:3000` e o banco local de teste `avaliacao_nosql_dsm`.

- **Resultado:** 28 requisições, 66 asserções aprovadas e 0 falhas.
- **Endpoints:** `GET /api/health` (200); `GET /api/categories` (200); `POST /api/products` (201); `GET /api/products/:id` (200; ID inválido 400); `GET /api/products` (200; paginação inválida e operador MongoDB enviado pelo cliente 400); `PATCH /api/products/:id` (200; estoque insuficiente 409); `DELETE /api/products/:id` (200, exclusão lógica); `GET /api/reports/stock-by-category` (200).
- **Compatibilidade com o enunciado:** criação usando `estoque` (201), atualização com `estoqueDelta` (200) e exclusão do produto de exemplo (200). O campo persistido continua sendo `quantidadeEstoque`.
- **Consultas:** `ativo=true` (igualdade); `precoMaiorQue=100` (`$gt`); `estoqueMax=10` (`$lte` em `quantidadeEstoque`); `precoMin=100&precoMax=500` (intervalo inclusivo); `termo=usb` (regex escapada, sem diferenciar caixa); `modo=e` e `modo=ou` (condições `$and`/`$or`); filtros `$exists` para descrição presente e ausente; paginação `limit=5` e `limit=100` (cap aplicado em 50).
- **Validações de segurança:** preço negativo, campos não permitidos, ID inválido, página não numérica e operador de consulta enviado pelo cliente foram rejeitados com HTTP 400; payload não executou operadores MongoDB.

## Aggregation e explain

Resultado real de `GET /api/reports/stock-by-category` após o seed e a execução da coleção:

| Categoria | Produtos | Unidades em estoque | Valor em estoque |
| --- | ---: | ---: | ---: |
| Armazenamento | 3 | 91 | R$ 18.380,00 |
| Informática | 3 | 16 | R$ 66.500,00 |
| Periféricos | 3 | 62 | R$ 14.959,00 |
| Áudio | 3 | 46 | R$ 6.947,50 |

O pipeline aplica `$match` aos produtos ativos, agrupa por categoria com `$group`, calcula quantidade e valor (`preco × quantidadeEstoque`), usa `$lookup`/`$unwind` para obter a categoria, seleciona os campos com `$project` e ordena com `$sort`.

Consulta executada no `mongosh`:

```js
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain("executionStats")
```

Resultado observado: `executionTimeMillis=0`, `totalDocsExamined=6`, `totalKeysExamined=6`; plano `FETCH` sobre `IXSCAN` no índice `ativo_1_preco_1`. O índice composto atende à igualdade em `ativo` e ao intervalo em `preco`, examinando os documentos correspondentes ao intervalo em vez de percorrer a coleção inteira. O tempo pode variar entre execuções; na verificação da restauração foi 15 ms.

## Backup e restauração

Executado em MongoDB local de teste, sem credenciais no código:

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/avaliacao_nosql_dsm"
mongodump --uri="$env:MONGODB_URI" --out="./backup"
mongorestore --drop --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" --nsInclude="avaliacao_nosql_dsm.*" --nsFrom="avaliacao_nosql_dsm.*" --nsTo="avaliacao_nosql_dsm_restore.*" ./backup/avaliacao_nosql_dsm
```

Resultado real: backup com 18 produtos e 4 categorias; restauração em `avaliacao_nosql_dsm_restore` de 22 documentos, 0 falhas. As duas coleções e os índices foram restaurados. O banco de restauração é separado do banco original.

## Arquivos de evidência visual

As capturas de tela e o relatório reunido estão em [`docs/evidencias/`](./evidencias/).

- `00-api-health.png`: resposta real de `GET /api/health`.
- `02-aggregation-api.png`: resposta real do endpoint de aggregation.
- `01-api-postman.png`, `02-aggregation.png`, `03-explain.png` e `04-backup-restauracao.png`: páginas de evidência dos resultados executados.
- `EVIDENCIAS-VISUAIS.pdf`: relatório visual consolidado em PDF com seis capturas.
