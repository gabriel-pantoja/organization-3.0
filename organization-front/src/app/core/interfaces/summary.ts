import type { Bill } from './bill';
import type { MonthTotal } from './month-total';
import type { StatusTotals } from './status-totals';

/** Resposta de `GET /api/summary`: valores em centavos. */
export interface Summary {
  /** Mês atual, `AAAA-MM` */
  month: string;
  totalCents: number;
  totals: StatusTotals;
  /** Do mês mais antigo ao atual. */
  history: MonthTotal[];
  /** Só as mais antigas; `overdueCount` diz quantas são. */
  overdue: Bill[];
  overdueCount: number;
  upcoming: Bill[];
}
