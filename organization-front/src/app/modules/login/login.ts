import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom } from 'rxjs';
import type { Credentials } from '../../core/interfaces/credentials';
import { failureMessage } from '../../core/services/failure-message';
import { emailAddress, existingPassword, focusFirstError } from '../../core/services/form-rules';
import { SessionService } from '../../core/services/session';
import { AccessCard } from '../../shared/components/access-card/access-card';
import { ForgotPassword } from './components/forgot-password/forgot-password';

@Component({
  selector: 'app-login',
  imports: [
    AccessCard,
    ForgotPassword,
    FormField,
    FormRoot,
    RouterLink,
    HlmButton,
    HlmInput,
    HlmSpinner,
    HlmDialogImports,
    HlmFieldImports,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly credentials = signal<Credentials>({ email: '', password: '' });

  /** Falha da última tentativa; some quando os dados mudam. */
  protected readonly failure = linkedSignal({
    source: this.credentials,
    computation: () => '',
  });

  protected readonly loginForm = form(
    this.credentials,
    (path) => {
      emailAddress(path.email);
      existingPassword(path.password, 'Informe sua senha.');
    },
    {
      submission: {
        action: () => this.login(),
        onInvalid: focusFirstError,
      },
    },
  );

  private async login(): Promise<void> {
    try {
      await firstValueFrom(this.session.login(this.credentials()));
      await this.router.navigateByUrl('/home');
    } catch (error) {
      this.failure.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'E-mail ou senha incorretos.'
          : failureMessage(error, 'Não foi possível entrar. Tente de novo.'),
      );
    }
  }
}
