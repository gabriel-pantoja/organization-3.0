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
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../core/decorators/current-user.decorator.js';
import {
  ApiError,
  ApiInvalidInput,
  ApiRateLimited,
  ApiSessionRequired,
} from '../../core/openapi/api-responses.js';
import { CategoriesService } from './categories.service.js';
import { CategoryResponseDto } from './dto/category-response.dto.js';
import { SaveCategoryDto } from './dto/save-category.dto.js';

const ApiCategoryNotFound = () =>
  ApiError(HttpStatus.NOT_FOUND, 'Categoria não encontrada');
const ApiNameTaken = () => ApiError(HttpStatus.CONFLICT, 'Nome já usado');

@ApiTags('categories')
@ApiSessionRequired()
@ApiRateLimited()
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar categorias',
    description: 'Em ordem alfabética.',
  })
  @ApiResponse({ status: 200, type: [CategoryResponseDto] })
  async list(@CurrentUser() userId: string): Promise<CategoryResponseDto[]> {
    const categories = await this.categories.list(userId);
    return categories.map((category) => CategoryResponseDto.from(category));
  }

  @Post()
  @ApiOperation({
    summary: 'Criar categoria',
    description: 'O nome não se repete.',
  })
  @ApiResponse({ status: 201, type: CategoryResponseDto })
  @ApiInvalidInput()
  @ApiNameTaken()
  async create(
    @CurrentUser() userId: string,
    @Body() { name }: SaveCategoryDto,
  ): Promise<CategoryResponseDto> {
    return CategoryResponseDto.from(await this.categories.create(userId, name));
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Renomear categoria',
    description: 'O nome não se repete.',
  })
  @ApiResponse({ status: 200, type: CategoryResponseDto })
  @ApiInvalidInput()
  @ApiCategoryNotFound()
  @ApiNameTaken()
  async rename(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { name }: SaveCategoryDto,
  ): Promise<CategoryResponseDto> {
    return CategoryResponseDto.from(
      await this.categories.rename(userId, id, name),
    );
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Excluir categoria',
    description: 'As contas dela ficam sem categoria.',
  })
  @ApiResponse({ status: 204, description: 'Categoria excluída' })
  @ApiInvalidInput('Id inválido')
  @ApiCategoryNotFound()
  async remove(
    @CurrentUser() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.categories.remove(userId, id);
  }
}
