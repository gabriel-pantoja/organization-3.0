import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { PASSWORD_LENGTH } from '../auth.constants.js';

export class SetPasswordDto {
  /** Token recebido no link. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  token: string;

  /** Senha nova. */
  @IsString()
  @MinLength(PASSWORD_LENGTH.min)
  @MaxLength(PASSWORD_LENGTH.max)
  password: string;
}
