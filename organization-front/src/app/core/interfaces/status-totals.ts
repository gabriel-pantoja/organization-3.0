import type { BillStatus } from '../enums/bill-status';

/** Centavos por situação. */
export type StatusTotals = Record<BillStatus, number>;
