import { ApiProperty } from '@nestjs/swagger';

/** Formato de erro de toda a API (o mesmo das exceções do NestJS). */
export class ApiErrorEnvelope {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  message: string | string[];

  @ApiProperty({ example: 'Bad Request' })
  error: string;
}
