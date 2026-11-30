import mongoose, { type FilterQuery } from 'mongoose';
import { HttpError } from './http-error';

type ProductFilter = FilterQuery<unknown>;

function numberParam(value: unknown, name: string): number | undefined {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || !value.trim()) throw new HttpError(400, `${name} deve ser numérico.`);
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new HttpError(400, `${name} deve ser numérico.`);
  return parsed;
}

function booleanParam(value: unknown, name: string): boolean | undefined {
  if (value === undefined || value === '') return undefined;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new HttpError(400, `${name} deve ser true ou false.`);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildProductFilter(query: Record<string, unknown>): ProductFilter {
  const clauses: ProductFilter[] = [];
  const ativo = booleanParam(query.ativo, 'ativo');
  const precoMaiorQue = numberParam(query.precoMaiorQue, 'precoMaiorQue');
  const precoMin = numberParam(query.precoMin, 'precoMin');
  const precoMax = numberParam(query.precoMax, 'precoMax');
  const estoqueMax = numberParam(query.estoqueMax, 'estoqueMax');
  const descricaoExiste = booleanParam(query.descricaoExiste, 'descricaoExiste');
  const somenteComDescricao = booleanParam(query.somenteComDescricao, 'somenteComDescricao');

  if (precoMin !== undefined && precoMax !== undefined && precoMin > precoMax) {
    throw new HttpError(400, 'precoMin não pode ser maior que precoMax.');
  }
  for (const [name, value] of [['precoMaiorQue', precoMaiorQue], ['precoMin', precoMin], ['precoMax', precoMax], ['estoqueMax', estoqueMax]] as const) {
    if (value !== undefined && value < 0) throw new HttpError(400, `${name} não pode ser negativo.`);
  }
  if (ativo !== undefined) clauses.push({ ativo });
  if (precoMaiorQue !== undefined) clauses.push({ preco: { $gt: precoMaiorQue } });
  if (precoMin !== undefined || precoMax !== undefined) {
    clauses.push({ preco: { ...(precoMin === undefined ? {} : { $gte: precoMin }), ...(precoMax === undefined ? {} : { $lte: precoMax }) } });
  }
  if (estoqueMax !== undefined) clauses.push({ quantidadeEstoque: { $lte: estoqueMax } });
  if (query.categoriaId !== undefined) {
    const categoriaId = String(query.categoriaId);
    if (!mongoose.isValidObjectId(categoriaId)) throw new HttpError(400, 'categoriaId inválido.');
    clauses.push({ categoriaId });
  }
  if (query.termo !== undefined) {
    if (typeof query.termo !== 'string') throw new HttpError(400, 'termo deve ser texto.');
    const term = query.termo.trim();
    if (!term || term.length > 80) throw new HttpError(400, 'termo deve ter entre 1 e 80 caracteres.');
    clauses.push({ nome: { $regex: escapeRegex(term), $options: 'i' } });
  }
  const descriptionExists = descricaoExiste ?? somenteComDescricao;
  if (descriptionExists === true) clauses.push({ descricao: { $exists: true, $nin: ['', null] } });
  if (descriptionExists === false) clauses.push({ descricao: { $exists: false } });

  const mode = query.modo === undefined ? 'e' : String(query.modo);
  if (mode !== 'e' && mode !== 'ou') throw new HttpError(400, 'modo deve ser e ou ou.');
  if (mode === 'ou' && clauses.length > 1) return { $or: clauses };
  if (clauses.length === 1) return clauses[0]!;
  return clauses.length > 1 ? { $and: clauses } : {};
}
