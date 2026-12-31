import { Injectable, inject } from '@angular/core';
import { Observable, defer, of } from 'rxjs';
import type { Bill } from '../app/core/interfaces/bill';
import type { Summary } from '../app/core/interfaces/summary';
import type { SummaryService } from '../app/core/services/summary';
import { CalendarService, addMonths } from '../app/core/services/calendar';

/**
 * API de resumo simulada para os testes das telas. Os valores são os das contas de
 * `FakeBillsService`, com o mesmo mês atual.
 */
@Injectable()
export class FakeSummaryService implements Pick<SummaryService, keyof SummaryService> {
  private readonly calendar = inject(CalendarService);

  get(): Observable<Summary> {
    return defer(() => of(this.example()));
  }

  private example(): Summary {
    const month = this.calendar.today().slice(0, 7);
    const aluguel: Bill = {
      id: '1',
      description: 'Aluguel',
      amountCents: 150000,
      dueDate: `${month}-05`,
      categoryId: '1',
      paidAt: null,
      paidTime: null,
      paymentMethod: null,
      bank: null,
    };
    const internet: Bill = {
      id: '2',
      description: 'Internet',
      amountCents: 9990,
      dueDate: `${month}-28`,
      categoryId: '1',
      paidAt: null,
      paidTime: null,
      paymentMethod: null,
      bank: null,
    };
    const seguro: Bill = {
      id: '9',
      description: 'Seguro do carro',
      amountCents: 32000,
      dueDate: `${addMonths(month, 1)}-08`,
      categoryId: '3',
      paidAt: null,
      paidTime: null,
      paymentMethod: null,
      bank: null,
    };

    const history = [198000, 231500, 187300, 254900, 219990, 224990].map((cents, index) => ({
      month: addMonths(month, index - 5),
      cents,
    }));

    return {
      month,
      totalCents: 224990,
      totals: { paid: 65000, pending: 9990, overdue: 150000 },
      history,
      overdue: [aluguel],
      overdueCount: 1,
      upcoming: [internet, seguro],
    };
  }
}
