import mongoose from 'mongoose';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';
import { parsePagination } from '../utils/pagination';
import { buildProductFilter } from '../utils/query-builders';
import { HttpError } from '../utils/http-error';

type ProductInput = Record<string, unknown>;

function normalizeStockFields(data: ProductInput): ProductInput {
  const normalized = { ...data };
  if (Object.hasOwn(data, 'estoque')) {
    if (Object.hasOwn(data, 'quantidadeEstoque')) throw new HttpError(400, 'Use apenas estoque ou quantidadeEstoque.');
    normalized.quantidadeEstoque = data.estoque;
    delete normalized.estoque;
  }
  if (Object.hasOwn(data, 'estoqueDelta')) {
    if (Object.hasOwn(data, 'quantidadeEstoqueDelta')) throw new HttpError(400, 'Use apenas estoqueDelta ou quantidadeEstoqueDelta.');
    normalized.quantidadeEstoqueDelta = data.estoqueDelta;
    delete normalized.estoqueDelta;
  }
  return normalized;
}

function assertObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'ID de produto inválido.');
}

function validateRequiredProductFields(data: ProductInput): asserts data is ProductInput & {
  nome: string;
  preco: number;
  quantidadeEstoque: number;
  categoriaId: string;
} {
  if (typeof data.nome !== 'string' || data.nome.trim().length < 2) {
    throw new HttpError(400, 'nome deve ter ao menos 2 caracteres.');
  }
  if (typeof data.preco !== 'number' || !Number.isFinite(data.preco) || data.preco < 0) {
    throw new HttpError(400, 'preco deve ser numérico e não negativo.');
  }
  if (typeof data.quantidadeEstoque !== 'number' || !Number.isInteger(data.quantidadeEstoque) || data.quantidadeEstoque < 0) {
    throw new HttpError(400, 'quantidadeEstoque deve ser inteiro e não negativo.');
  }
  if (typeof data.categoriaId !== 'string' || !mongoose.isValidObjectId(data.categoriaId)) {
    throw new HttpError(400, 'categoriaId inválido.');
  }
  if (data.ativo !== undefined && typeof data.ativo !== 'boolean') throw new HttpError(400, 'ativo deve ser booleano.');
  if (data.descricao !== undefined && data.descricao !== null && typeof data.descricao !== 'string') {
    throw new HttpError(400, 'descricao deve ser texto.');
  }
  if (data.tags !== undefined && (!Array.isArray(data.tags) || data.tags.some((tag) => typeof tag !== 'string'))) {
    throw new HttpError(400, 'tags deve ser uma lista de textos.');
  }
}

export async function createProduct(data: ProductInput) {
  data = normalizeStockFields(data);
  const allowed = new Set(['nome', 'descricao', 'preco', 'quantidadeEstoque', 'ativo', 'categoriaId', 'tags']);
  const unknown = Object.keys(data).find((key) => !allowed.has(key));
  if (unknown) throw new HttpError(400, `Campo não permitido: ${unknown}.`);
  validateRequiredProductFields(data);
  if (!(await Category.exists({ _id: data.categoriaId }))) {
    throw new HttpError(400, 'categoriaId não corresponde a uma categoria existente.');
  }

  return Product.create({
    nome: data.nome,
    descricao: data.descricao,
    preco: data.preco,
    quantidadeEstoque: data.quantidadeEstoque,
    ativo: data.ativo,
    categoriaId: data.categoriaId,
    tags: data.tags,
  });
}

export async function getProductById(id: string) {
  assertObjectId(id);
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export async function listProducts(query: Record<string, unknown>) {
  const filter = buildProductFilter(query);
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function updateProduct(id: string, data: ProductInput) {
  assertObjectId(id);
  data = normalizeStockFields(data);
  const allowed = new Set(['nome', 'descricao', 'preco', 'quantidadeEstoque', 'ativo', 'categoriaId', 'tags', 'quantidadeEstoqueDelta']);
  const unknown = Object.keys(data).find((key) => !allowed.has(key));
  if (unknown) throw new HttpError(400, `Campo não permitido: ${unknown}.`);

  const set: Record<string, unknown> = {};
  for (const field of ['nome', 'descricao', 'preco', 'quantidadeEstoque', 'ativo', 'categoriaId', 'tags']) {
    if (Object.hasOwn(data, field)) set[field] = data[field];
  }
  if (set.nome !== undefined && (typeof set.nome !== 'string' || set.nome.trim().length < 2)) {
    throw new HttpError(400, 'nome deve ter ao menos 2 caracteres.');
  }
  if (set.descricao !== undefined && set.descricao !== null && typeof set.descricao !== 'string') {
    throw new HttpError(400, 'descricao deve ser texto.');
  }
  if (set.preco !== undefined && (typeof set.preco !== 'number' || !Number.isFinite(set.preco) || set.preco < 0)) {
    throw new HttpError(400, 'preco deve ser numérico e não negativo.');
  }
  if (set.quantidadeEstoque !== undefined && (typeof set.quantidadeEstoque !== 'number' || !Number.isInteger(set.quantidadeEstoque) || set.quantidadeEstoque < 0)) {
    throw new HttpError(400, 'quantidadeEstoque deve ser inteiro e não negativo.');
  }
  if (set.ativo !== undefined && typeof set.ativo !== 'boolean') throw new HttpError(400, 'ativo deve ser booleano.');
  if (set.tags !== undefined && (!Array.isArray(set.tags) || set.tags.some((tag) => typeof tag !== 'string'))) {
    throw new HttpError(400, 'tags deve ser uma lista de textos.');
  }
  if (set.categoriaId !== undefined) {
    if (typeof set.categoriaId !== 'string' || !mongoose.isValidObjectId(set.categoriaId)) {
      throw new HttpError(400, 'categoriaId inválido.');
    }
    if (!(await Category.exists({ _id: set.categoriaId }))) {
      throw new HttpError(400, 'categoriaId não corresponde a uma categoria existente.');
    }
  }

  const hasStockDelta = data.quantidadeEstoqueDelta !== undefined;
  if (hasStockDelta && (typeof data.quantidadeEstoqueDelta !== 'number' || !Number.isInteger(data.quantidadeEstoqueDelta))) {
    throw new HttpError(400, 'quantidadeEstoqueDelta deve ser um inteiro.');
  }
  if (hasStockDelta && Object.hasOwn(set, 'quantidadeEstoque')) throw new HttpError(400, 'Use quantidadeEstoque ou quantidadeEstoqueDelta, não ambos.');
  if (Object.keys(set).length === 0 && !hasStockDelta) throw new HttpError(400, 'Informe ao menos um campo para atualizar.');

  const delta = hasStockDelta ? (data.quantidadeEstoqueDelta as number) : 0;
  const filter = { _id: id, ...(delta < 0 ? { quantidadeEstoque: { $gte: -delta } } : {}) };
  const update = {
    ...(Object.keys(set).length ? { $set: set } : {}),
    ...(hasStockDelta ? { $inc: { quantidadeEstoque: delta } } : {}),
  };
  const product = await Product.findOneAndUpdate(filter, update, { new: true, runValidators: true });
  if (product) return product;
  if (!(await Product.exists({ _id: id }))) throw new HttpError(404, 'Produto não encontrado.');
  throw new HttpError(409, 'A atualização deixaria o estoque negativo.');
}

export async function deleteProduct(id: string) {
  assertObjectId(id);
  const product = await Product.findByIdAndUpdate(id, { $set: { ativo: false } }, { new: true, runValidators: true });
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export async function stockByCategory() {
  return Product.aggregate([
    { $match: { ativo: true } },
    {
      $group: {
        _id: '$categoriaId',
        quantidadeProdutos: { $sum: 1 },
        unidadesEmEstoque: { $sum: '$quantidadeEstoque' },
        valorTotalEmEstoque: { $sum: { $multiply: ['$preco', '$quantidadeEstoque'] } },
      },
    },
    { $lookup: { from: Category.collection.name, localField: '_id', foreignField: '_id', as: 'categoria' } },
    { $unwind: '$categoria' },
    {
      $project: {
        _id: 0,
        categoriaId: '$_id',
        categoria: '$categoria.nome',
        quantidadeProdutos: 1,
        unidadesEmEstoque: 1,
        valorTotalEmEstoque: { $round: ['$valorTotalEmEstoque', 2] },
      },
    },
    { $sort: { categoria: 1 } },
  ]);
}
