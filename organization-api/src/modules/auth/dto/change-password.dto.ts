import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { PASSWORD_LENGTH } from '../auth.constants.js';

export class ChangePasswordDto {
  /** Senha atual. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(PASSWORD_LENGTH.max)
  currentPassword: string;

  /** Senha nova. */
  @IsString()
  @MinLength(PASSWORD_LENGTH.min)
  @MaxLength(PASSWORD_LENGTH.max)
  newPassword: string;
}
