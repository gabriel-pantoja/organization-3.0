import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { BillStatus } from '../../core/enums/bill-status';
import type { StatusTotals } from '../../core/interfaces/status-totals';
import type { Summary } from '../../core/interfaces/summary';
import { CalendarService } from '../../core/services/calendar';
import { SessionService } from '../../core/services/session';
import { SummaryService } from '../../core/services/summary';
import { DueDate } from '../../shared/components/due-date/due-date';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { LoadError } from '../../shared/components/load-error/load-error';
import { Loading } from '../../shared/components/loading/loading';
import { Money } from '../../shared/components/money/money';
import { MonthlyChart } from '../../shared/components/monthly-chart/monthly-chart';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { StatusChart } from '../../shared/components/status-chart/status-chart';
import { SummaryCard } from '../../shared/components/summary-card/summary-card';

const NO_TOTALS: StatusTotals = {
  [BillStatus.Paid]: 0,
  [BillStatus.Pending]: 0,
  [BillStatus.Overdue]: 0,
};

@Component({
  selector: 'app-home',
  imports: [
    DueDate,
    EmptyState,
    HlmButton,
    LoadError,
    Loading,
    Money,
    MonthlyChart,
    PageHeader,
    RouterLink,
    StatusBadge,
    StatusChart,
    SummaryCard,
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly service = inject(SummaryService);
  private readonly today = inject(CalendarService).today();
  private readonly user = inject(SessionService).user;
  protected readonly BillStatus = BillStatus;

  protected readonly greeting = computed(
    () => `Olá, ${this.user()?.firstName ?? ''}. Este é o resumo do mês.`,
  );

  protected readonly summary = rxResource({ stream: () => this.service.get() });

  /** Sem resumo carregado, as seções ficam vazias: o template mostra carregando ou erro antes. */
  private readonly data = computed<Summary | undefined>(() =>
    this.summary.hasValue() ? this.summary.value() : undefined,
  );

  protected readonly total = computed(() => this.data()?.totalCents ?? 0);
  protected readonly totals = computed(() => this.data()?.totals ?? NO_TOTALS);
  protected readonly history = computed(() => this.data()?.history ?? []);
  protected readonly overdue = computed(() => this.data()?.overdue ?? []);
  protected readonly overdueCount = computed(() => this.data()?.overdueCount ?? 0);
  /** Contas é por mês: o link abre o da atrasada mais antiga, já filtrado. */
  protected readonly overdueParams = computed(() => ({
    month: this.overdue()[0]?.dueDate.slice(0, 7),
    status: BillStatus.Overdue,
  }));
  protected readonly upcoming = computed(() =>
    (this.data()?.upcoming ?? []).map((bill) => ({
      bill,
      dueToday: bill.dueDate === this.today,
    })),
  );
}
