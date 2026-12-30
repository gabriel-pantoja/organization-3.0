/** Erro de regra de negócio. O `DomainExceptionFilter` o converte em HTTP. */
export abstract class DomainError extends Error {}

// Cada erro de um módulo estende uma categoria, que define o status HTTP.
export abstract class InvalidInputError extends DomainError {}
export abstract class UnauthorizedError extends DomainError {}
export abstract class NotFoundError extends DomainError {}
export abstract class ConflictError extends DomainError {}
