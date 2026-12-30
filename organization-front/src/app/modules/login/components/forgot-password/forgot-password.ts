import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom } from 'rxjs';
import { AccountService } from '../../../../core/services/account';
import { failureMessage } from '../../../../core/services/failure-message';
import { emailAddress, focusFirstError } from '../../../../core/services/form-rules';

/** Conteúdo do modal de recuperação de senha, aberto pela tela Entrar. */
@Component({
  selector: 'app-forgot-password',
  imports: [FormField, FormRoot, HlmButton, HlmInput, HlmSpinner, HlmFieldImports],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {
  private readonly accounts = inject(AccountService);
  private readonly request = signal({ email: '' });

  /** Pedido recebido; volta a `false` quando o e-mail muda. */
  protected readonly requested = linkedSignal({
    source: this.request,
    computation: () => false,
  });

  /** Falha da última tentativa; some quando o e-mail muda. */
  protected readonly failure = linkedSignal({
    source: this.request,
    computation: () => '',
  });

  protected readonly recoveryForm = form(this.request, (path) => emailAddress(path.email), {
    submission: {
      action: () => this.requestLink(),
      onInvalid: focusFirstError,
    },
  });

  private async requestLink(): Promise<void> {
    this.failure.set('');
    try {
      await firstValueFrom(this.accounts.requestPasswordLink(this.request().email));
      this.requested.set(true);
    } catch (error) {
      this.failure.set(failureMessage(error, 'Não foi possível pedir o link. Tente de novo.'));
    }
  }
}
