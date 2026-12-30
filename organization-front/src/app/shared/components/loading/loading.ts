import { Component } from '@angular/core';

/** Esqueleto enquanto o conteúdo carrega. */
@Component({
  selector: 'app-loading',
  template: `
    <div role="status" class="loading">
      <span class="loading__label">Carregando…</span>
      @for (block of blocks; track block) {
        <div class="loading__block" aria-hidden="true"></div>
      }
    </div>
  `,
  styleUrl: './loading.css',
})
export class Loading {
  protected readonly blocks = [1, 2, 3];
}
