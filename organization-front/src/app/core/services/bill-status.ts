import { BillStatus } from '../enums/bill-status';
import type { Bill } from '../interfaces/bill';

/** "Atrasada" não é gravada: é uma conta pendente com vencimento anterior a `today`. */
export function statusOf(bill: Bill, today: string): BillStatus {
  if (bill.paidAt) return BillStatus.Paid;
  return bill.dueDate < today ? BillStatus.Overdue : BillStatus.Pending;
}
