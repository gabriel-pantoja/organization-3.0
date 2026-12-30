import {
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideUserRound } from '@ng-icons/lucide';
import { Theme } from '../../../core/enums/theme';
import { SessionService } from '../../../core/services/session';
import { ThemeService } from '../../../core/services/theme';

/** Avatar de quem está na sessão, com o menu do perfil e do tema. */
@Component({
  selector: 'app-user-menu',
  imports: [
    CdkMenu,
    CdkMenuGroup,
    CdkMenuItem,
    CdkMenuItemRadio,
    CdkMenuTrigger,
    NgIcon,
    RouterLink,
    RouterLinkActive,
  ],
  providers: [provideIcons({ lucideCheck, lucideUserRound })],
  templateUrl: './user-menu.html',
  styleUrl: './user-menu.css',
})
export class UserMenu {
  private readonly session = inject(SessionService);
  private readonly themes = inject(ThemeService);

  protected readonly theme = this.themes.theme;
  protected readonly options = [
    { value: Theme.System, label: 'Sistema' },
    { value: Theme.Light, label: 'Claro' },
    { value: Theme.Dark, label: 'Escuro' },
  ];

  protected readonly initials = computed(() => {
    const user = this.session.user();
    return user ? (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase() : '';
  });

  protected choose(theme: Theme): void {
    this.themes.set(theme);
  }
}
