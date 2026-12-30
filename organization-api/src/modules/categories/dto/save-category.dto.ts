import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { trim } from '../../../core/dto/transforms.js';

import { CATEGORY_NAME_LENGTH } from '../categories.constants.js';

/** Criar e renomear recebem o mesmo corpo. */
export class SaveCategoryDto {
  /** @example 'Educação' */
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(CATEGORY_NAME_LENGTH)
  name: string;
}
