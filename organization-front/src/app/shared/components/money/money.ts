import { Component, computed, input } from '@angular/core';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Centavos como texto em reais, para onde não cabe o componente (gráficos). */
export function formatCents(cents: number): string {
  return BRL.format(cents / 100);
}

/** Valor em reais; recebe centavos. */
@Component({
  selector: 'app-money',
  template: '{{ text() }}',
})
export class Money {
  readonly cents = input.required<number>();
  protected readonly text = computed(() => formatCents(this.cents()));
}
