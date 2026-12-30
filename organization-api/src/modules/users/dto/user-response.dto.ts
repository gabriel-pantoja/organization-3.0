import { ApiProperty } from '@nestjs/swagger';
import type { User } from '../entities/user.entity.js';

/** Só os campos públicos do usuário. */
export class UserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty({ format: 'email' })
  email: string;

  static from({ id, firstName, lastName, email }: User): UserResponseDto {
    return { id, firstName, lastName, email };
  }
}
