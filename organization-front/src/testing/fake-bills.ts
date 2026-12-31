import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, defer, of, throwError } from 'rxjs';
import type { Bill, BillInput, BillQuery } from '../app/core/interfaces/bill';
import type { Page, PageRequest } from '../app/core/interfaces/page';
import type { Payment } from '../app/core/interfaces/payment';
import { statusOf } from '../app/core/services/bill-status';
import type { BillsService } from '../app/core/services/bills';
import { CalendarService, addMonths } from '../app/core/services/calendar';
import { pageOf } from './page-of';

const paymentOf = (payment: Payment | null) => ({
  paidAt: payment?.date ?? null,
  paidTime: payment?.time ?? null,
  paymentMethod: payment?.method ?? null,
  bank: payment?.bank ?? null,
});

/** API de contas simulada, em memória, para os testes das telas. */
@Injectable()
export class FakeBillsService implements Pick<BillsService, keyof BillsService> {
  private readonly calendar = inject(CalendarService);
  private bills: Bill[] = this.examples();
  private nextId = this.bills.length + 1;

  /** Como a API: filtra, ordena (pagas por último, por vencimento) e pagina. */
  list({ month, status, categoryId }: BillQuery, page: PageRequest): Observable<Page<Bill>> {
    return defer(() => {
      const today = this.calendar.today();
      const found = this.bills
        .filter((bill) => bill.dueDate.startsWith(month))
        .filter((bill) => !status || statusOf(bill, today) === status)
        .filter((bill) => !categoryId || bill.categoryId === categoryId)
        .sort(
          (a, b) => Number(!!a.paidAt) - Number(!!b.paidAt) || a.dueDate.localeCompare(b.dueDate),
        );
      return of(pageOf(found, page));
    });
  }

  /** Inclui contas direto, para testar várias páginas. */
  addMany(month: string, count: number): void {
    const added = Array.from({ length: count }, (_, index) => ({
      ...paymentOf(null),
      id: String(this.nextId++),
      description: `Conta ${index + 1}`,
      amountCents: 100,
      dueDate: `${month}-20`,
      categoryId: null,
    }));
    this.bills = [...this.bills, ...added];
  }

  get(id: string): Observable<Bill> {
    return defer(() => {
      const bill = this.bills.find((item) => item.id === id);
      return bill ? of(bill) : throwError(() => new HttpErrorResponse({ status: 404 }));
    });
  }

  create(input: BillInput): Observable<Bill> {
    return defer(() => {
      const bill = { ...input, id: String(this.nextId++), ...paymentOf(null) };
      this.bills = [...this.bills, bill];
      return of(bill);
    });
  }

  update(id: string, input: BillInput): Observable<Bill> {
    return this.change(id, input);
  }

  setPayment(id: string, payment: Payment | null): Observable<Bill> {
    return this.change(id, paymentOf(payment));
  }

  remove(id: string): Observable<void> {
    return defer(() => {
      this.bills = this.bills.filter((item) => item.id !== id);
      return of(undefined);
    });
  }

  private change(id: string, changes: Partial<Bill>): Observable<Bill> {
    return defer(() => {
      const current = this.bills.find((item) => item.id === id);
      if (!current) return throwError(() => new HttpErrorResponse({ status: 404 }));

      const bill = { ...current, ...changes };
      this.bills = this.bills.map((item) => (item.id === id ? bill : item));
      return of(bill);
    });
  }

  /** Três contas no mês atual, pagas nos cinco anteriores e uma no seguinte. */
  private examples(): Bill[] {
    const month = this.calendar.today().slice(0, 7);
    const example = (
      id: string,
      description: string,
      amountCents: number,
      day: string,
      categoryId: string,
      paidAt: string | null = null,
    ) => ({
      ...paymentOf(null),
      id,
      description,
      amountCents,
      dueDate: `${month}-${day}`,
      categoryId,
      paidAt,
    });

    const past = [198000, 231500, 187300, 254900, 219990].map((amountCents, index) => {
      const previous = addMonths(month, index - 5);
      return {
        ...paymentOf(null),
        id: String(index + 4),
        description: 'Despesas da casa',
        amountCents,
        dueDate: `${previous}-10`,
        categoryId: '1',
        paidAt: `${previous}-10`,
      };
    });

    return [
      example('1', 'Aluguel', 150000, '05', '1'),
      example('2', 'Internet', 9990, '28', '1'),
      example('3', 'Mercado', 65000, '10', '2', `${month}-09`),
      ...past,
      {
        id: '9',
        description: 'Seguro do carro',
        amountCents: 32000,
        dueDate: `${addMonths(month, 1)}-08`,
        categoryId: '3',
        ...paymentOf(null),
      },
    ];
  }
}
