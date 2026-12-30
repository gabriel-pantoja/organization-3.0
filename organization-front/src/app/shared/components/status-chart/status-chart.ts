import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideClock, lucideTriangleAlert } from '@ng-icons/lucide';
import { HLM_CHART_THEME, HlmChartImports, hlmChartTooltip } from '@spartan-ng/helm/chart';
import { defineChart } from '@tanstack/charts';
import { barX } from '@tanstack/charts/bar';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { stack } from '@tanstack/charts/stack';
import { BillStatus } from '../../../core/enums/bill-status';
import type { StatusTotals } from '../../../core/interfaces/status-totals';
import { Money, formatCents } from '../money/money';

const SERIES = [
  { status: BillStatus.Paid, label: 'Pago', icon: 'lucideCheck', color: 'var(--success)' },
  { status: BillStatus.Pending, label: 'A vencer', icon: 'lucideClock', color: 'var(--warning)' },
  {
    status: BillStatus.Overdue,
    label: 'Atrasado',
    icon: 'lucideTriangleAlert',
    color: 'var(--destructive)',
  },
];

/** Quanto do mês está pago, a vencer e atrasado, numa única barra empilhada. */
@Component({
  selector: 'app-status-chart',
  imports: [HlmChartImports, Money, NgIcon],
  providers: [provideIcons({ lucideCheck, lucideClock, lucideTriangleAlert })],
  templateUrl: './status-chart.html',
  styleUrl: './status-chart.css',
})
export class StatusChart {
  /** Centavos por situação. */
  readonly totals = input.required<StatusTotals>();

  protected readonly series = computed(() =>
    SERIES.map((item) => ({ ...item, cents: this.totals()[item.status] })),
  );
  protected readonly empty = computed(() => this.series().every((item) => !item.cents));

  protected readonly options = computed(() => {
    const data = this.series().filter((item) => item.cents > 0);

    return {
      ariaLabel: 'Situação do mês',
      height: 48,
      definition: defineChart({
        marks: [
          barX(data, {
            x: 'cents',
            y: () => 'mês',
            z: 'label',
            fill: (item) => item.color,
            // Contorno na cor do cartão: separa os segmentos.
            stroke: 'var(--card)',
            strokeWidth: 2,
            layout: stack({ order: data.map((item) => item.label) }),
          }),
        ],
        scales: {
          x: { scale: scaleLinear, axis: false },
          y: { scale: scaleBand, axis: false },
        },
        margin: 0,
        theme: HLM_CHART_THEME,
        tooltip: hlmChartTooltip<(typeof data)[number], number, string>({
          format: (point) => `${point.datum.label}: ${formatCents(point.datum.cents)}`,
        }),
      }),
    };
  });
}
