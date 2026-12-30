import { Service, signal } from '@angular/core';
import { Theme } from '../enums/theme';

/** A mesma chave é lida pelo script de `src/index.html`, antes de o Angular iniciar. */
const STORAGE_KEY = 'theme';

@Service()
export class ThemeService {
  private readonly current = signal(this.saved());
  readonly theme = this.current.asReadonly();

  set(theme: Theme): void {
    this.current.set(theme);

    try {
      if (theme === Theme.System) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Armazenamento bloqueado: a escolha vale só até recarregar.
    }

    const systemIsDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    document.documentElement.classList.toggle(
      'dark',
      theme === Theme.Dark || (theme === Theme.System && systemIsDark),
    );
  }

  private saved(): Theme {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === Theme.Light || value === Theme.Dark ? value : Theme.System;
    } catch {
      return Theme.System;
    }
  }
}
