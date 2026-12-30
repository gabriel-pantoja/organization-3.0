import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom } from 'rxjs';
import { AccountService } from '../../core/services/account';
import { failureMessage } from '../../core/services/failure-message';
import { focusFirstError, newPassword } from '../../core/services/form-rules';
import { AccessCard } from '../../shared/components/access-card/access-card';

@Component({
  selector: 'app-new-password',
  imports: [
    AccessCard,
    FormField,
    FormRoot,
    RouterLink,
    HlmButton,
    HlmInput,
    HlmSpinner,
    HlmFieldImports,
  ],
  templateUrl: './new-password.html',
  styleUrl: './new-password.css',
})
export class NewPassword {
  private readonly accounts = inject(AccountService);
  /** O `passwordTokenGuard` só abre a tela com um token no endereço. */
  private readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';
  private readonly data = signal({ password: '' });

  /** Senha salva; volta a `false` quando o campo muda. */
  protected readonly saved = linkedSignal({
    source: this.data,
    computation: () => false,
  });

  /** Falha da última tentativa; some quando o campo muda. */
  protected readonly failure = linkedSignal({
    source: this.data,
    computation: () => '',
  });

  protected readonly passwordForm = form(this.data, (path) => newPassword(path.password), {
    submission: {
      action: () => this.save(),
      onInvalid: focusFirstError,
    },
  });

  private async save(): Promise<void> {
    this.failure.set('');
    try {
      await firstValueFrom(this.accounts.setPassword(this.token, this.data().password));
      this.saved.set(true);
    } catch (error) {
      // O formulário já valida a senha como a API: o 400 que sobra é o do link.
      this.failure.set(
        error instanceof HttpErrorResponse && error.status === 400
          ? 'Este link é inválido, venceu ou já foi usado.'
          : failureMessage(error, 'Não foi possível salvar a senha. Tente de novo.'),
      );
    }
  }
}
