import { Component, computed, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormField, form } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { Observable, map } from 'rxjs';
import { BANK_NAMES } from '../../core/enums/bank';
import { BillStatus } from '../../core/enums/bill-status';
import { PAYMENT_METHOD_NAMES } from '../../core/enums/payment-method';
import type { Bill } from '../../core/interfaces/bill';
import { statusOf } from '../../core/services/bill-status';
import { BillsService } from '../../core/services/bills';
import { CalendarService, addMonths } from '../../core/services/calendar';
import { CategoriesService } from '../../core/services/categories';
import { failureMessage } from '../../core/services/failure-message';
import { ConfirmDelete } from '../../shared/components/confirm-delete/confirm-delete';
import { DueDate } from '../../shared/components/due-date/due-date';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { LoadError } from '../../shared/components/load-error/load-error';
import { Loading } from '../../shared/components/loading/loading';
import { Money } from '../../shared/components/money/money';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { PaymentDialog } from './components/payment-dialog/payment-dialog';

const ORDER = [BillStatus.Overdue, BillStatus.Pending, BillStatus.Paid];
const NO_FILTERS = { status: '', categoryId: '' };

const MONTH_NAME = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const toDate = (month: string) => new Date(`${month}-01T00:00:00Z`);

/** O que vem depois da data do pagamento: hora, forma e banco, quando houver. */
function paymentDetails({ paidTime, paymentMethod, bank }: Bill): string {
  const time = paidTime ? ` às ${paidTime}` : '';
  const names = [paymentMethod && PAYMENT_METHOD_NAMES[paymentMethod], bank && BANK_NAMES[bank]];
  return [time, ...names.filter(Boolean).map((name) => ` · ${name}`)].join('');
}

@Component({
  selector: 'app-bills',
  imports: [
    ConfirmDelete,
    DueDate,
    EmptyState,
    FormField,
    LoadError,
    Loading,
    Money,
    PageHeader,
    PaymentDialog,
    StatusBadge,
    RouterLink,
    HlmButton,
    HlmInput,
  ],
  templateUrl: './bills.html',
  styleUrl: './bills.css',
})
export class Bills {
  private readonly service = inject(BillsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly today = inject(CalendarService).today();
  private readonly monthParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('month'))),
  );

  /** Mês do endereço (`?month=AAAA-MM`) ou, sem ele, o atual. */
  protected readonly month = computed(() => {
    const month = this.monthParam();
    return month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : this.today.slice(0, 7);
  });
  protected readonly monthName = computed(() => MONTH_NAME.format(toDate(this.month())));

  private readonly filters = signal({ ...NO_FILTERS });
  protected readonly filterForm = form(this.filters);
  protected readonly failure = signal('');

  private readonly categoryList = rxResource({ stream: () => this.categoriesService.list() });
  private readonly bills = rxResource({
    params: () => this.month(),
    stream: ({ params }) => this.service.list(params),
  });

  protected readonly categories = computed(() =>
    this.categoryList.hasValue() ? this.categoryList.value() : [],
  );
  protected readonly loadFailed = computed(
    () => !!this.bills.error() || !!this.categoryList.error(),
  );
  protected readonly loading = computed(
    () => !this.bills.hasValue() || !this.categoryList.hasValue(),
  );

  protected readonly statuses = [
    { value: BillStatus.Overdue, label: 'Atrasadas' },
    { value: BillStatus.Pending, label: 'Pendentes' },
    { value: BillStatus.Paid, label: 'Pagas' },
  ];

  private readonly monthBills = computed(() => (this.bills.hasValue() ? this.bills.value() : []));

  protected readonly rows = computed(() => {
    const names = new Map(this.categories().map((item) => [item.id, item.name]));
    const { status: wantedStatus, categoryId } = this.filters();

    return this.monthBills()
      .map((bill) => {
        const status = statusOf(bill, this.today);
        return {
          bill,
          status,
          dueToday: status === BillStatus.Pending && bill.dueDate === this.today,
          category: names.get(bill.categoryId ?? '') ?? 'Sem categoria',
          payment: paymentDetails(bill),
        };
      })
      .filter((row) => !wantedStatus || row.status === wantedStatus)
      .filter((row) => !categoryId || row.bill.categoryId === categoryId)
      .sort(
        (a, b) =>
          ORDER.indexOf(a.status) - ORDER.indexOf(b.status) ||
          a.bill.dueDate.localeCompare(b.bill.dueDate),
      );
  });
  /** Há contas no mês, mas os filtros escondem todas. */
  protected readonly filteredOut = computed(
    () => this.rows().length === 0 && this.monthBills().length > 0,
  );

  protected shiftMonth(step: number): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { month: addMonths(this.month(), step) },
    });
  }

  protected clearFilters(): void {
    this.filters.set({ ...NO_FILTERS });
  }

  protected retry(): void {
    this.bills.reload();
    this.categoryList.reload();
  }

  protected unpay(bill: Bill): void {
    this.run(this.service.setPayment(bill.id, null));
  }

  protected reload(): void {
    this.failure.set('');
    this.bills.reload();
  }

  protected remove(bill: Bill): void {
    this.run(this.service.remove(bill.id));
  }

  private run(action: Observable<unknown>): void {
    this.failure.set('');
    action.subscribe({
      next: () => this.bills.reload(),
      error: (error: unknown) =>
        this.failure.set(failureMessage(error, 'Não foi possível concluir. Tente de novo.')),
    });
  }
}
