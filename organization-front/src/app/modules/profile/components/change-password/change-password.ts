import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormField, FormRoot, form, required, validate } from '@angular/forms/signals';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom } from 'rxjs';
import { failureMessage } from '../../../../core/services/failure-message';
import {
  existingPassword,
  focusFirstError,
  newPassword,
} from '../../../../core/services/form-rules';
import { SessionService } from '../../../../core/services/session';

const NO_PASSWORDS = { currentPassword: '', newPassword: '', confirmation: '' };

/** Conteúdo do modal de troca de senha, aberto pela tela Meu perfil. */
@Component({
  selector: 'app-change-password',
  imports: [FormField, FormRoot, HlmButton, HlmInput, HlmSpinner, HlmFieldImports],
  templateUrl: './change-password.html',
  styleUrl: './change-password.css',
})
export class ChangePassword {
  private readonly session = inject(SessionService);
  private readonly passwords = signal({ ...NO_PASSWORDS });

  /** Os avisos somem quando os dados mudam. */
  protected readonly passwordSaved = linkedSignal({
    source: this.passwords,
    computation: () => '',
  });
  protected readonly passwordFailure = linkedSignal({
    source: this.passwords,
    computation: () => '',
  });

  protected readonly passwordForm = form(
    this.passwords,
    (path) => {
      existingPassword(path.currentPassword, 'Informe sua senha atual.');
      newPassword(path.newPassword);
      required(path.confirmation, { message: 'Repita a senha nova.' });
      validate(path.confirmation, ({ value, valueOf }) =>
        value() && value() !== valueOf(path.newPassword)
          ? { kind: 'mismatch', message: 'As senhas não são iguais.' }
          : null,
      );
    },
    {
      submission: {
        action: () => this.changePassword(),
        onInvalid: focusFirstError,
      },
    },
  );

  private async changePassword(): Promise<void> {
    this.passwordFailure.set('');
    try {
      const { currentPassword, newPassword } = this.passwords();
      await firstValueFrom(this.session.changePassword({ currentPassword, newPassword }));
      this.passwordForm().reset({ ...NO_PASSWORDS });
      this.passwordSaved.set('Senha alterada.');
    } catch (error) {
      this.passwordFailure.set(
        error instanceof HttpErrorResponse && error.status === 400
          ? 'Senha atual incorreta.'
          : failureMessage(error, 'Não foi possível alterar a senha. Tente de novo.'),
      );
    }
  }
}
