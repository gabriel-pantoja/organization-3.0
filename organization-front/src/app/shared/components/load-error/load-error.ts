import { Component, input, output } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';

/** Falha ao carregar uma tela, com nova tentativa. */
@Component({
  selector: 'app-load-error',
  imports: [HlmButton],
  template: `
    <div role="alert" class="load-error">
      <p>{{ message() }}</p>
      <button
        hlmBtn
        type="button"
        variant="outline"
        class="load-error__retry"
        (click)="retry.emit()"
      >
        Tentar de novo
      </button>
    </div>
  `,
  styleUrl: './load-error.css',
})
export class LoadError {
  readonly message = input.required<string>();
  readonly retry = output<void>();
}
