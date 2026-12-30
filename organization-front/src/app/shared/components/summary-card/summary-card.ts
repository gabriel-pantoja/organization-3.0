import { Component, input } from '@angular/core';
import { Money } from '../money/money';

export type SummaryTone = 'default' | 'success' | 'warning' | 'destructive';

/** Indicador do dashboard: rótulo e valor. */
@Component({
  selector: 'app-summary-card',
  imports: [Money],
  templateUrl: './summary-card.html',
  styleUrl: './summary-card.css',
})
export class SummaryCard {
  readonly label = input.required<string>();
  readonly cents = input.required<number>();
  readonly tone = input<SummaryTone>('default');
}
