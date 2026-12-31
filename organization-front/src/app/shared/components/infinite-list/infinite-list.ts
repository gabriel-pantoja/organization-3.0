import { Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';

/**
 * Área com rolagem própria para uma lista paginada (conteúdo projetado). Pede mais ao
 * chegar perto do fim; o botão serve ao teclado e para tentar de novo.
 */
@Component({
  selector: 'app-infinite-list',
  imports: [HlmButton, HlmSpinner],
  templateUrl: './infinite-list.html',
  styleUrl: './infinite-list.css',
})
export class InfiniteList {
  /** Nome da área para quem usa leitor de tela. */
  readonly label = input.required<string>();
  readonly shown = input.required<number>();
  readonly total = input.required<number>();
  readonly hasMore = input.required<boolean>();
  readonly loadingMore = input(false);
  readonly failure = input('');
  readonly more = output<void>();

  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly end = viewChild<ElementRef<HTMLElement>>('end');

  constructor() {
    afterRenderEffect((onCleanup) => {
      const end = this.end()?.nativeElement;
      // Observar de novo a cada página: se o fim continuar à vista, pede a próxima.
      this.shown();
      // Depois de uma falha, só o botão tenta de novo.
      if (!end || this.loadingMore() || this.failure()) return;
      // O jsdom dos testes não tem `IntersectionObserver`.
      if (typeof IntersectionObserver === 'undefined') return;

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            this.more.emit();
          }
        },
        { root: this.scroller().nativeElement, rootMargin: '0px 0px 200px' },
      );
      observer.observe(end);
      onCleanup(() => observer.disconnect());
    });
  }
}
