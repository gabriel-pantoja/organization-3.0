import { Throttle } from '@nestjs/throttler';
import { RATE_LIMIT } from '../security/security.constants.js';

/** Limite por minuto diferente do padrão, para uma rota. */
export const RateLimit = (requests: number) =>
  Throttle({ default: { limit: requests, ttl: RATE_LIMIT.ttlMs } });
