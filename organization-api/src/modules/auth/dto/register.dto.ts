import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { normalizeEmail, trim } from '../../../core/dto/transforms.js';

import { USER_FIELD_LENGTH } from '../../users/users.constants.js';

export class RegisterDto {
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

  /** E-mail, salvo em minúsculas. */
  @Transform(normalizeEmail)
  @IsEmail()
  @MaxLength(USER_FIELD_LENGTH.email)
  email: string;
}
