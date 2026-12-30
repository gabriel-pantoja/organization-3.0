import { Transform } from 'class-transformer';
import {
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { trim } from '../../../core/dto/transforms.js';

import { BILL_DESCRIPTION_LENGTH } from '../bills.constants.js';

/** Maior valor da coluna `int`. */
const MAX_CENTS = 2_147_483_647;

export class CreateBillDto {
  /** @example 'Aluguel' */
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(BILL_DESCRIPTION_LENGTH)
  description: string;

  /**
   * Valor em centavos
   * @example 150000
   */
  @IsInt()
  @Min(1)
  @Max(MAX_CENTS)
  amountCents: number;

  /**
   * Vencimento, `AAAA-MM-DD`
   * @example '2027-01-10'
   */
  // O plugin não deduz o formato de data a partir das validações.
  @ApiProperty({ format: 'date' })
  @Matches(/^[1-9]\d{3}-\d{2}-\d{2}$/, {
    message: 'dueDate must be a date as YYYY-MM-DD',
  })
  @IsISO8601({ strict: true })
  dueDate: string;

  /** Id de uma categoria sua; `null` deixa a conta sem categoria */
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsUUID()
  categoryId?: string | null;
}
