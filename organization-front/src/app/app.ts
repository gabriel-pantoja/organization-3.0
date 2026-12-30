import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HlmSpinner } from '@spartan-ng/helm/spinner';

/** Raiz: avisa a espera enquanto os guards e o código da tela não terminam. */
@Component({
  selector: 'app-root',
  imports: [HlmSpinner, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);

  /** Nenhuma tela abriu ainda. Vale também durante os redirecionamentos dos guards. */
  protected readonly opening = computed(() => this.router.lastSuccessfulNavigation() === null);
  protected readonly navigating = computed(() => this.router.currentNavigation() !== null);
}
