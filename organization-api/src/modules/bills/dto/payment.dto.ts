import { IsIn, IsISO8601, IsMilitaryTime, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  type Bank,
  BANKS,
  type PaymentMethod,
  PAYMENT_METHODS,
} from '../bills.constants.js';

export class PaymentDto {
  /**
   * Dia do pagamento, `AAAA-MM-DD`; não pode ser futuro
   * @example '2027-01-10'
   */
  @ApiProperty({ format: 'date' })
  @Matches(/^[1-9]\d{3}-\d{2}-\d{2}$/, {
    message: 'date must be a date as YYYY-MM-DD',
  })
  @IsISO8601({ strict: true })
  date: string;

  /**
   * Hora do pagamento em São Paulo, `HH:mm`
   * @example '14:30'
   */
  @IsMilitaryTime()
  time: string;

  /** Forma de pagamento */
  @IsIn(PAYMENT_METHODS)
  method: PaymentMethod;

  /** Banco usado no pagamento */
  @IsIn(BANKS)
  bank: Bank;
}
