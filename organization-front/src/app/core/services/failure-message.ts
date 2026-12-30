import { HttpErrorResponse } from '@angular/common/http';

/** Texto de uma falha: o limite de requisições da API tem aviso próprio. */
export function failureMessage(error: unknown, fallback: string): string {
  return error instanceof HttpErrorResponse && error.status === 429
    ? 'Muitas tentativas. Aguarde um minuto e tente de novo.'
    : fallback;
}
