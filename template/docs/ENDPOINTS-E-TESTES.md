# Endpoints e roteiro rápido de testes

Base URL: `http://localhost:3000`

As requisições estão disponíveis em `postman/avaliacao-mongodb.postman_collection.json`. Execute `npm run seed` somente em banco de teste; o comando apaga as coleções `products` e `categories`.

## Health
`GET /api/health`

## Categorias
`GET /api/categories` lista as categorias para obter um `categoriaId` válido.

## Criar produto
`POST /api/products`
```json
{
  "nome": "Monitor 24",
  "descricao": "Monitor Full HD",
  "preco": 899.9,
  "quantidadeEstoque": 10,
  "ativo": true,
  "categoriaId": "ID_DE_CATEGORIA",
  "tags": ["monitor", "fullhd"]
}
```

O campo canônico é `quantidadeEstoque`; a API também aceita `estoque` nos exemplos do guia em PDF e o normaliza para o mesmo campo.

## Listar e filtrar
- `GET /api/products?page=1&limit=5`
- `GET /api/products?ativo=true`
- `GET /api/products?precoMaiorQue=100` (usa `$gt`)
- `GET /api/products?precoMin=100&precoMax=500`
- `GET /api/products?estoqueMax=10`
- `GET /api/products?termo=notebook`
- `GET /api/products?somenteComDescricao=true`
- `GET /api/products?descricaoExiste=false`
- Combine filtros com `modo=e` (padrão `$and`) ou `modo=ou` (`$or`).

## Consultar por ID
`GET /api/products/:id`

## Atualizar
`PATCH /api/products/:id`
```json
{ "preco": 950, "quantidadeEstoqueDelta": -2, "descricao": "Monitor atualizado" }
```
O serviço deverá traduzir os campos aceitos para $set e quantidadeEstoqueDelta para $inc em `quantidadeEstoque`.

## Excluir/desativar
`DELETE /api/products/:id`

## Relatório
`GET /api/reports/stock-by-category`

## Casos mínimos
1. Criar produto válido e recusar preço/estoque negativos.
2. Consultar produto existente e ID inválido.
3. Filtrar ativo, faixa de preço e estoque máximo.
4. Buscar por termo via regex de forma segura.
5. Filtrar documentos com/sem descrição ($exists).
6. Atualizar preço com $set e estoque com $inc.
7. Paginar com limit acima do máximo.
8. Conferir relatório agregado por categoria.
