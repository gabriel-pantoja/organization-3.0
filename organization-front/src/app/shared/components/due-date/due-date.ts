import { Component, computed, input } from '@angular/core';

/** Vencimento `AAAA-MM-DD` como `DD/MM/AAAA`, sem virar um instante com fuso. */
@Component({
  selector: 'app-due-date',
  template: '{{ text() }}',
})
export class DueDate {
  readonly date = input.required<string>();
  protected readonly text = computed(() => this.date().split('-').reverse().join('/'));
}
