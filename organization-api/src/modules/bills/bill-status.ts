import type { Bill } from './entities/bill.entity.js';

export const BILL_STATUSES = ['pending', 'overdue', 'paid'] as const;

/** "Atrasada" não é gravada: é uma conta pendente vencida antes de hoje. */
export type BillStatus = (typeof BILL_STATUSES)[number];

export function statusOf(
  { dueDate, paidAt }: Pick<Bill, 'dueDate' | 'paidAt'>,
  today: string,
): BillStatus {
  if (paidAt) return 'paid';
  return dueDate < today ? 'overdue' : 'pending';
}
