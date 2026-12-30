import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../core/decorators/current-user.decorator.js';
import {
  ApiRateLimited,
  ApiSessionRequired,
} from '../../core/openapi/api-responses.js';
import { SummaryResponseDto } from './dto/summary-response.dto.js';
import { SummaryService } from './summary.service.js';

@ApiTags('summary')
@ApiSessionRequired()
@ApiRateLimited()
@Controller('summary')
export class SummaryController {
  constructor(private readonly summary: SummaryService) {}

  @Get()
  @ApiOperation({
    summary: 'Resumo do mês',
    description:
      'Totais do mês atual, histórico de 6 meses, atrasadas e próximos vencimentos.',
  })
  @ApiResponse({ status: 200, type: SummaryResponseDto })
  async show(@CurrentUser() userId: string): Promise<SummaryResponseDto> {
    return SummaryResponseDto.from(await this.summary.of(userId));
  }
}
