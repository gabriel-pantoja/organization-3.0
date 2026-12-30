import type { Provider } from '@angular/core';
import { BillsService } from '../app/core/services/bills';
import { CategoriesService } from '../app/core/services/categories';
import { SummaryService } from '../app/core/services/summary';
import { FakeBillsService } from './fake-bills';
import { FakeCategoriesService } from './fake-categories';
import { FakeSummaryService } from './fake-summary';

/** Contas, categorias e resumo em memória no lugar da API. */
export function provideFakeData(): Provider[] {
  return [
    { provide: BillsService, useClass: FakeBillsService },
    { provide: CategoriesService, useClass: FakeCategoriesService },
    { provide: SummaryService, useClass: FakeSummaryService },
  ];
}
