import type { Bank } from '../enums/bank';
import type { PaymentMethod } from '../enums/payment-method';

export interface Bill {
  id: string;
  description: string;
  amountCents: number;
  /** `AAAA-MM-DD` */
  dueDate: string;
  categoryId: string | null;
  /** `AAAA-MM-DD`, ou `null` enquanto não foi paga. */
  paidAt: string | null;
  /** `HH:mm`. Contas pagas antes de existirem os três abaixo os têm nulos. */
  paidTime: string | null;
  paymentMethod: PaymentMethod | null;
  bank: Bank | null;
}

export type BillInput = Pick<Bill, 'description' | 'amountCents' | 'dueDate' | 'categoryId'>;
