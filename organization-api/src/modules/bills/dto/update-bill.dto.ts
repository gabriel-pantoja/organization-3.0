import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsObject, ValidateIf, ValidateNested } from 'class-validator';
import { CreateBillDto } from './create-bill.dto.js';
import { PaymentDto } from './payment.dto.js';

// `skipNullProperties: false`: campo ausente é ignorado, mas `null` é recusado.
export class UpdateBillDto extends PartialType(CreateBillDto, {
  skipNullProperties: false,
}) {
  /** Dados do pagamento, para marcar como paga; `null` desmarca */
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsObject()
  @ValidateNested()
  @Type(() => PaymentDto)
  payment?: PaymentDto | null;
}
