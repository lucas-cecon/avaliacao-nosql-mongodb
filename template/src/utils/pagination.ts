import { HttpError } from './http-error';

export function parsePagination(pageValue?: unknown, limitValue?: unknown) {
  const parse = (value: unknown, fallback: number, field: string) => {
    if (value === undefined || value === '') return fallback;
    if (typeof value !== 'string' || !/^\d+$/.test(value)) throw new HttpError(400, `${field} deve ser um inteiro positivo.`);
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 1) throw new HttpError(400, `${field} deve ser um inteiro positivo.`);
    return number;
  };

  const page = parse(pageValue, 1, 'page');
  const requestedLimit = parse(limitValue, 10, 'limit');
  const limit = Math.min(requestedLimit, 50);
  return { page, limit, skip: (page - 1) * limit };
}
