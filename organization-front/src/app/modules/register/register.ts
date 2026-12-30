import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormField, FormRoot, type TreeValidationResult, form } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom } from 'rxjs';
import { FIELD_LIMITS } from '../../core/constants/field-limits';
import type { NewAccount } from '../../core/interfaces/new-account';
import { AccountService } from '../../core/services/account';
import { failureMessage } from '../../core/services/failure-message';
import { emailAddress, focusFirstError, requiredText } from '../../core/services/form-rules';
import { AccessCard } from '../../shared/components/access-card/access-card';

@Component({
  selector: 'app-register',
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
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly accounts = inject(AccountService);
  private readonly account = signal<NewAccount>({ firstName: '', lastName: '', email: '' });

  /** Conta criada; volta a `false` quando os dados mudam. */
  protected readonly created = linkedSignal({
    source: this.account,
    computation: () => false,
  });

  /** Falha da última tentativa; some quando os dados mudam. */
  protected readonly failure = linkedSignal({
    source: this.account,
    computation: () => '',
  });

  protected readonly registerForm = form(
    this.account,
    (path) => {
      requiredText(path.firstName, 'Informe seu nome.', FIELD_LIMITS.userName);
      requiredText(path.lastName, 'Informe seu sobrenome.', FIELD_LIMITS.userName);
      emailAddress(path.email);
    },
    {
      submission: {
        action: () => this.register(),
        onInvalid: focusFirstError,
      },
    },
  );

  /** Devolve o erro do campo quando o e-mail já tem conta. */
  private async register(): Promise<TreeValidationResult> {
    this.failure.set('');
    try {
      await firstValueFrom(this.accounts.register(this.account()));
      this.created.set(true);
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 409) {
        return {
          fieldTree: this.registerForm.email,
          kind: 'emailTaken',
          message: 'Este e-mail já está cadastrado.',
        };
      }
      this.failure.set(failureMessage(error, 'Não foi possível criar a conta. Tente de novo.'));
    }
    return undefined;
  }
}
