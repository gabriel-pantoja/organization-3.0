import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../core/decorators/public.decorator.js';
import { ApiRateLimited } from '../../core/openapi/api-responses.js';
import { HealthService } from './health.service.js';

@ApiTags('health')
@ApiRateLimited()
@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Conferir a API',
    description: 'Responde se a API está no ar, sem consultar o banco.',
  })
  @ApiResponse({ status: 200, schema: { type: 'string' } })
  getHello(): string {
    return this.healthService.getHello();
  }
}
