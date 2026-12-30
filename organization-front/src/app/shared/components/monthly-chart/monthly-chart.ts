import { Component, computed, input } from '@angular/core';
import { HLM_CHART_THEME, HlmChartImports, hlmChartTooltip } from '@spartan-ng/helm/chart';
import { defineChart } from '@tanstack/charts';
import { barY } from '@tanstack/charts/bar';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import type { MonthTotal } from '../../../core/interfaces/month-total';
import { Money, formatCents } from '../money/money';

type MonthRow = MonthTotal & { label: string };

const SHORT_MONTH = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const AXIS_MONEY = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
});

/** Total de cada mês, em colunas. */
@Component({
  selector: 'app-monthly-chart',
  imports: [HlmChartImports, Money],
  templateUrl: './monthly-chart.html',
  styleUrl: './monthly-chart.css',
})
export class MonthlyChart {
  readonly totals = input.required<MonthTotal[]>();

  protected readonly rows = computed(() =>
    this.totals().map((item) => ({
      ...item,
      label: SHORT_MONTH.format(new Date(`${item.month}-01T00:00:00Z`)).replace('.', ''),
    })),
  );
  protected readonly empty = computed(() => this.totals().every((item) => !item.cents));

  protected readonly options = computed(() => ({
    ariaLabel: 'Total por mês nos últimos 6 meses',
    height: 220,
    definition: defineChart({
      marks: [
        barY(this.rows(), {
          x: 'label',
          y: 'cents',
          fill: 'var(--chart-1)',
          radius: 4,
          maxThickness: 32,
        }),
      ],
      scales: {
        x: { scale: () => scaleBand<string>().padding(0.2) },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: true,
          axis: {
            line: false,
            ticks: { count: 4, format: (cents: number) => AXIS_MONEY.format(cents / 100) },
          },
        },
      },
      theme: HLM_CHART_THEME,
      tooltip: hlmChartTooltip<MonthRow, string, number>({
        format: (point) => `${point.datum.label}: ${formatCents(point.datum.cents)}`,
      }),
    }),
  }));
}
