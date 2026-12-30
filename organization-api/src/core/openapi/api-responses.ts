import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiExtraModels,
  ApiResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { ACCESS_TOKEN } from '../security/security.constants.js';
import { ApiErrorEnvelope } from './api-error-envelope.dto.js';

/** Resposta de erro no formato da API. */
export const ApiError = (status: HttpStatus, description: string) =>
  applyDecorators(
    ApiExtraModels(ApiErrorEnvelope),
    ApiResponse({
      status,
      description,
      schema: { $ref: getSchemaPath(ApiErrorEnvelope) },
    }),
  );

export const ApiInvalidInput = (description = 'Dados inválidos') =>
  ApiError(HttpStatus.BAD_REQUEST, description);

/** O limite de requisições vale para todas as rotas. */
export const ApiRateLimited = () =>
  ApiError(HttpStatus.TOO_MANY_REQUESTS, 'Muitas tentativas');

/** Rota que exige o cookie de acesso. */
export const ApiSessionRequired = () =>
  applyDecorators(
    ApiCookieAuth(ACCESS_TOKEN.cookie),
    ApiError(HttpStatus.UNAUTHORIZED, 'Sem sessão válida'),
  );
