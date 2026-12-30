/** Único algoritmo aceito na conferência dos tokens. */
export const JWT_ALGORITHM = 'HS256';

export const ACCESS_TOKEN = {
  type: 'access',
  cookie: 'access_token',
  path: '/',
  expiresInSeconds: 15 * 60,
} as const;

export const REFRESH_TOKEN = {
  type: 'refresh',
  cookie: 'refresh_token',
  path: '/api/auth',
  expiresInSeconds: 7 * 24 * 60 * 60,
} as const;

/** Requisições por minuto, por endereço. */
export const RATE_LIMIT = {
  ttlMs: 60_000,
  default: 100,
  credentials: 5,
  refresh: 30,
} as const;
