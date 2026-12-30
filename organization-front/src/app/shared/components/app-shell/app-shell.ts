import { Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCirclePlus,
  lucideLayoutDashboard,
  lucideList,
  lucideLogOut,
  lucideTags,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { failureMessage } from '../../../core/services/failure-message';
import { SessionService } from '../../../core/services/session';
import { Brand } from '../brand/brand';
import { UserMenu } from '../user-menu/user-menu';

/** Rota pai das telas com sessão: menu, saída e a tela atual no `router-outlet`. */
@Component({
  selector: 'app-shell',
  imports: [Brand, HlmButton, NgIcon, RouterLink, RouterLinkActive, RouterOutlet, UserMenu],
  providers: [
    provideIcons({
      lucideCirclePlus,
      lucideLayoutDashboard,
      lucideList,
      lucideLogOut,
      lucideTags,
    }),
  ],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShell {
  protected readonly items = [
    { path: '/home', label: 'Dashboard', icon: 'lucideLayoutDashboard' },
    { path: '/bills/new', label: 'Cadastrar débito', icon: 'lucideCirclePlus' },
    { path: '/bills', label: 'Contas', icon: 'lucideList' },
    { path: '/categories', label: 'Categorias', icon: 'lucideTags' },
  ];
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly failure = signal('');

  /** O atalho leva o foco ao conteúdo, sem mudar o endereço. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.host.nativeElement.querySelector<HTMLElement>('#shell-content')?.focus();
  }

  protected logout(): void {
    this.failure.set('');
    this.session.logout().subscribe({
      next: () => void this.router.navigateByUrl('/login'),
      error: (error: unknown) =>
        this.failure.set(failureMessage(error, 'Não foi possível sair. Tente de novo.')),
    });
  }
}
