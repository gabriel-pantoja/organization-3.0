import { Component, input } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { Brand } from '../brand/brand';

/** Cartão centralizado das telas sem sessão. */
@Component({
  selector: 'app-access-card',
  imports: [Brand, HlmCardImports],
  template: `
    <main class="access">
      <div hlmCard class="access__card">
        <div hlmCardHeader>
          <app-brand class="access__brand" />
          <h1 class="access__title">{{ heading() }}</h1>
          <p hlmCardDescription>{{ description() }}</p>
        </div>
        <div hlmCardContent class="access__content">
          <ng-content />
        </div>
      </div>
    </main>
  `,
  styleUrl: './access-card.css',
})
export class AccessCard {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
