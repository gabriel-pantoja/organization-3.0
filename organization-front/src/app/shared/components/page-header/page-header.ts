import { Component, input } from '@angular/core';

/** Título da tela, texto de apoio e a ação principal (conteúdo projetado). */
@Component({
  selector: 'app-page-header',
  template: `
    <div>
      <h1 class="page-header__title">{{ heading() }}</h1>
      @if (subtitle()) {
        <p class="page-header__subtitle">{{ subtitle() }}</p>
      }
    </div>
    <ng-content />
  `,
  styleUrl: './page-header.css',
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly subtitle = input('');
}
