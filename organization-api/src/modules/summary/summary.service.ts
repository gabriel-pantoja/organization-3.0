import { Injectable } from '@nestjs/common';
import { addMonths, daysOf } from '../../core/dates/months.js';
import { today } from '../../core/dates/today.js';
import { type BillStatus, statusOf } from '../bills/bill-status.js';
import { BillsService } from '../bills/bills.service.js';
import type { Bill } from '../bills/entities/bill.entity.js';
import {
  HISTORY_MONTHS,
  OVERDUE_LIMIT,
  UPCOMING_LIMIT,
} from './summary.constants.js';

export interface Summary {
  /** Mês atual, `AAAA-MM`. */
  month: string;
  totalCents: number;
  totals: Record<BillStatus, number>;
  history: { month: string; cents: number }[];
  /** Só as mais antigas; `overdueCount` diz quantas são. */
  overdue: Bill[];
  overdueCount: number;
  upcoming: Bill[];
}

const sum = (bills: Bill[]) =>
  bills.reduce((total, bill) => total + bill.amountCents, 0);

@Injectable()
export class SummaryService {
  constructor(private readonly bills: BillsService) {}

  /**
   * Uma consulta só, do começo do histórico ao fim do mês seguinte: o volume de
   * uma pessoa é pequeno para calcular em memória.
   */
  async of(userId: string): Promise<Summary> {
    const now = today();
    const month = now.slice(0, 7);
    const months = Array.from({ length: HISTORY_MONTHS }, (_, index) =>
      addMonths(month, index - HISTORY_MONTHS + 1),
    );
    const bills = await this.bills.listDueBetween(
      userId,
      daysOf(months[0])[0],
      daysOf(addMonths(month, 1))[1],
    );

    const dueIn = (target: string) =>
      bills.filter((bill) => bill.dueDate.startsWith(target));
    const withStatus = (list: Bill[], status: BillStatus) =>
      list.filter((bill) => statusOf(bill, now) === status);
    const current = dueIn(month);
    const overdue = withStatus(bills, 'overdue');

    return {
      month,
      totalCents: sum(current),
      totals: {
        paid: sum(withStatus(current, 'paid')),
        pending: sum(withStatus(current, 'pending')),
        overdue: sum(withStatus(current, 'overdue')),
      },
      history: months.map((item) => ({ month: item, cents: sum(dueIn(item)) })),
      // A consulta já vem ordenada por vencimento.
      overdue: overdue.slice(0, OVERDUE_LIMIT),
      overdueCount: overdue.length,
      upcoming: withStatus(bills, 'pending').slice(0, UPCOMING_LIMIT),
    };
  }
}
