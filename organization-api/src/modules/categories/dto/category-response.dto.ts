import { ApiProperty } from '@nestjs/swagger';
import type { Category } from '../entities/category.entity.js';

export class CategoryResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  static from({ id, name }: Category): CategoryResponseDto {
    return { id, name };
  }
}
