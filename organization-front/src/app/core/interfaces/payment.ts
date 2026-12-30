import type { Bank } from '../enums/bank';
import type { PaymentMethod } from '../enums/payment-method';

export interface Payment {
  /** `AAAA-MM-DD` */
  date: string;
  /** `HH:mm` em São Paulo */
  time: string;
  method: PaymentMethod;
  bank: Bank;
}
