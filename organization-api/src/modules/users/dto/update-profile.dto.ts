import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { trim } from '../../../core/dto/transforms.js';

import { USER_FIELD_LENGTH } from '../users.constants.js';

export class UpdateProfileDto {
  /** Nome. */
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(USER_FIELD_LENGTH.name)
  firstName: string;

  /** Sobrenome. */
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(USER_FIELD_LENGTH.name)
  lastName: string;
}
