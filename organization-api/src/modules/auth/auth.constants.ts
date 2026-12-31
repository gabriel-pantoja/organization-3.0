export const PASSWORD_TOKEN = {
  type: 'password',
  expiresInSeconds: 24 * 60 * 60,
} as const;

/** Tempo em que um refresh recém-trocado ainda é aceito (chamadas simultâneas). */
export const REFRESH_GRACE_MS = 10_000;

export const PASSWORD_LENGTH = { min: 8, max: 128 } as const;

export const PASSWORD_LINK_MAIL = {
  subject: 'Defina sua senha no Organization',
  template: 'password-link',
} as const;
