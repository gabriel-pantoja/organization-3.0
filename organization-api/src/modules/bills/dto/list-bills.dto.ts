import { IsIn, IsUUID, Matches, ValidateIf } from 'class-validator';
import { PageQueryDto } from '../../../core/pagination/page-query.dto.js';
import { BILL_STATUSES, type BillStatus } from '../bill-status.js';

export class ListBillsDto extends PageQueryDto {
  /**
   * Mês do vencimento, `AAAA-MM`
   * @example '2027-01'
   */
  @Matches(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/, { message: 'month must be YYYY-MM' })
  month: string;

  /** Só as contas nesta situação */
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(BILL_STATUSES)
  status?: BillStatus;

  /** Só as contas desta categoria */
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID()
  categoryId?: string;
}
