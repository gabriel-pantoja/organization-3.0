import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../core/decorators/current-user.decorator.js';
import {
  ApiError,
  ApiInvalidInput,
  ApiPaginatedResponse,
  ApiRateLimited,
  ApiSessionRequired,
} from '../../core/openapi/api-responses.js';
import { type Paginated, paginated } from '../../core/pagination/pagination.js';
import { BillsService } from './bills.service.js';
import { BillResponseDto } from './dto/bill-response.dto.js';
import { CreateBillDto } from './dto/create-bill.dto.js';
import { ListBillsDto } from './dto/list-bills.dto.js';
import { UpdateBillDto } from './dto/update-bill.dto.js';

const ApiBillNotFound = () =>
  ApiError(HttpStatus.NOT_FOUND, 'Conta não encontrada');

@ApiTags('bills')
@ApiSessionRequired()
@ApiRateLimited()
@Controller('bills')
export class BillsController {
  constructor(private readonly bills: BillsService) {}

  @Post()
  @ApiOperation({
    summary: 'Cadastrar conta',
    description: 'Cria uma conta pendente para quem está logado.',
  })
  @ApiResponse({ status: 201, type: BillResponseDto })
  @ApiInvalidInput()
  async create(
    @CurrentUser() userId: string,
    @Body() dto: CreateBillDto,
  ): Promise<BillResponseDto> {
    return BillResponseDto.from(await this.bills.create(userId, dto));
  }

  @Get()
  @ApiOperation({
    summary: 'Listar contas do mês',
    description:
      'Paginada: atrasadas, pendentes e pagas, por vencimento, com filtros opcionais de situação e categoria.',
  })
  @ApiPaginatedResponse(BillResponseDto)
  @ApiInvalidInput()
  async list(
    @CurrentUser() userId: string,
    @Query() query: ListBillsDto,
  ): Promise<Paginated<BillResponseDto>> {
    const { month, status, categoryId } = query;
    const result = await this.bills.list(userId, month, query, {
      status,
      categoryId,
    });
    return paginated(result, query, (bill) => BillResponseDto.from(bill));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar conta', description: 'Uma conta pelo id.' })
  @ApiResponse({ status: 200, type: BillResponseDto })
  @ApiInvalidInput('Id inválido')
  @ApiBillNotFound()
  async findOne(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<BillResponseDto> {
    return BillResponseDto.from(await this.bills.findOne(userId, id));
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Alterar conta',
    description:
      'Altera os campos enviados; `payment` marca como paga e `null` desmarca.',
  })
  @ApiResponse({ status: 200, type: BillResponseDto })
  @ApiInvalidInput()
  @ApiBillNotFound()
  async update(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBillDto,
  ): Promise<BillResponseDto> {
    return BillResponseDto.from(await this.bills.update(userId, id, dto));
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Excluir conta', description: 'Apaga a conta.' })
  @ApiResponse({ status: 204, description: 'Conta excluída' })
  @ApiInvalidInput('Id inválido')
  @ApiBillNotFound()
  async remove(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.bills.remove(userId, id);
  }
}
