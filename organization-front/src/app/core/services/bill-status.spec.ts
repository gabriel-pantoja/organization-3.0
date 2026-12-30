import { BillStatus } from '../enums/bill-status';
import type { Bill } from '../interfaces/bill';
import { statusOf } from './bill-status';

describe('statusOf', () => {
  const bill: Bill = {
    id: '1',
    description: 'Luz',
    amountCents: 100,
    dueDate: '2026-06-15',
    categoryId: null,
    paidAt: null,
    paidTime: null,
    paymentMethod: null,
    bank: null,
  };

  it('is pending until the due date, inclusive', () => {
    expect(statusOf(bill, '2026-06-14')).toBe(BillStatus.Pending);
    expect(statusOf(bill, '2026-06-15')).toBe(BillStatus.Pending);
  });

  it('is overdue after the due date', () => {
    expect(statusOf(bill, '2026-06-16')).toBe(BillStatus.Overdue);
  });

  it('is paid even after the due date', () => {
    expect(statusOf({ ...bill, paidAt: '2026-06-20' }, '2026-06-21')).toBe(BillStatus.Paid);
  });
});
