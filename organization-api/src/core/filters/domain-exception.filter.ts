import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ConflictError,
  DomainError,
  InvalidInputError,
  NotFoundError,
  UnauthorizedError,
} from '../errors/domain.error.js';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter<DomainError> {
  catch(error: DomainError, host: ArgumentsHost): void {
    const exception = this.toHttp(error);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(exception.getStatus())
      .json(exception.getResponse());
  }

  private toHttp(error: DomainError): HttpException {
    if (error instanceof InvalidInputError) {
      return new BadRequestException(error.message);
    }
    if (error instanceof UnauthorizedError) {
      return new UnauthorizedException(error.message);
    }
    if (error instanceof NotFoundError) {
      return new NotFoundException(error.message);
    }
    if (error instanceof ConflictError) {
      return new ConflictException(error.message);
    }
    // Erro de domínio sem categoria é falha de programação: vira 500.
    throw error;
  }
}
