import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideClock, lucideTriangleAlert } from '@ng-icons/lucide';
import { BillStatus } from '../../../core/enums/bill-status';

const STYLES = {
  [BillStatus.Paid]: { text: 'Paga', icon: 'lucideCheck' },
  [BillStatus.Pending]: { text: 'Pendente', icon: 'lucideClock' },
  [BillStatus.Overdue]: { text: 'Atrasada', icon: 'lucideTriangleAlert' },
};

@Component({
  selector: 'app-status-badge',
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck, lucideClock, lucideTriangleAlert })],
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.css',
})
export class StatusBadge {
  readonly status = input.required<BillStatus>();
  readonly dueToday = input(false);

  protected readonly view = computed(() => STYLES[this.status()]);
}
