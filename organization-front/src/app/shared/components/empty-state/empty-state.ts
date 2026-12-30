import { Component, input } from '@angular/core';

/** Lista vazia: o que houve e, se couber, a próxima ação (conteúdo projetado). */
@Component({
  selector: 'app-empty-state',
  template: `
    <p class="empty-state__message">{{ message() }}</p>
    <ng-content />
  `,
  styleUrl: './empty-state.css',
})
export class EmptyState {
  readonly message = input.required<string>();
}
