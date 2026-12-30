import { ApiProperty } from '@nestjs/swagger';
import {
  type Bank,
  BANKS,
  type PaymentMethod,
  PAYMENT_METHODS,
} from '../bills.constants.js';
import type { Bill } from '../entities/bill.entity.js';

export class BillResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ description: 'Valor em centavos' })
  amountCents: number;

  @ApiProperty({ format: 'date' })
  dueDate: string;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  categoryId: string | null;

  @ApiProperty({ type: String, format: 'date', nullable: true })
  paidAt: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Hora do pagamento, `HH:mm`',
  })
  paidTime: string | null;

  @ApiProperty({ enum: PAYMENT_METHODS, nullable: true })
  paymentMethod: PaymentMethod | null;

  @ApiProperty({ enum: BANKS, nullable: true })
  bank: Bank | null;

  static from({
    id,
    description,
    amountCents,
    dueDate,
    categoryId,
    paidAt,
    paidTime,
    paymentMethod,
    bank,
  }: Bill): BillResponseDto {
    return {
      id,
      description,
      amountCents,
      dueDate,
      categoryId,
      paidAt,
      // A coluna `time` volta com os segundos.
      paidTime: paidTime?.slice(0, 5) ?? null,
      paymentMethod,
      bank,
    };
  }
}
