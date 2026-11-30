import { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { HttpError } from '../utils/http-error';

// Não envia stack trace, URI, credenciais ou detalhes internos ao consumidor da API.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const duplicate = typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
  const requestError = typeof err === 'object' && err !== null && 'status' in err &&
    typeof err.status === 'number' && err.status >= 400 && err.status < 500;
  const status = err instanceof HttpError ? err.statusCode
    : duplicate ? 409
      : err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError ? 400
        : requestError ? err.status : 500;
  const message = err instanceof HttpError ? err.message
    : duplicate ? 'Já existe um registro com esses dados.'
      : err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError ? err.message
        : requestError ? (err.status === 413 ? 'Requisição muito grande.' : 'Requisição inválida.')
          : 'Erro interno do servidor.';
  if (status === 500) console.error('Falha interna ao processar requisição.');
  res.status(status).json({ erro: message });
};
