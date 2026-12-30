import { Transform } from 'class-transformer';
import { IsEmail, MaxLength } from 'class-validator';
import { normalizeEmail } from '../../../core/dto/transforms.js';

import { USER_FIELD_LENGTH } from '../../users/users.constants.js';

export class PasswordLinkDto {
  /** E-mail da conta. */
  @Transform(normalizeEmail)
  @IsEmail()
  @MaxLength(USER_FIELD_LENGTH.email)
  email: string;
}
