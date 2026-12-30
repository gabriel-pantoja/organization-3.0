import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { PASSWORD_LENGTH } from '../auth.constants.js';
import { normalizeEmail } from '../../../core/dto/transforms.js';

import { USER_FIELD_LENGTH } from '../../users/users.constants.js';

export class LoginDto {
  /** E-mail da conta. */
  @Transform(normalizeEmail)
  @IsEmail()
  @MaxLength(USER_FIELD_LENGTH.email)
  email: string;

  /** Senha. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(PASSWORD_LENGTH.max)
  password: string;
}
