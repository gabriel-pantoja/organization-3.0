import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom } from 'rxjs';
import { FIELD_LIMITS } from '../../core/constants/field-limits';
import { failureMessage } from '../../core/services/failure-message';
import { focusFirstError, requiredText } from '../../core/services/form-rules';
import { SessionService } from '../../core/services/session';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { ChangePassword } from './components/change-password/change-password';

@Component({
  selector: 'app-profile',
  imports: [
    PageHeader,
    ChangePassword,
    FormField,
    FormRoot,
    HlmButton,
    HlmInput,
    HlmSpinner,
    HlmCardImports,
    HlmDialogImports,
    HlmFieldImports,
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private readonly session = inject(SessionService);

  protected readonly user = this.session.user;

  private readonly names = signal({
    firstName: this.user()?.firstName ?? '',
    lastName: this.user()?.lastName ?? '',
  });
  /** Os avisos somem quando os dados do formulário mudam. */
  protected readonly namesSaved = linkedSignal({ source: this.names, computation: () => '' });
  protected readonly namesFailure = linkedSignal({ source: this.names, computation: () => '' });
  protected readonly namesForm = form(
    this.names,
    (path) => {
      requiredText(path.firstName, 'Informe seu nome.', FIELD_LIMITS.userName);
      requiredText(path.lastName, 'Informe seu sobrenome.', FIELD_LIMITS.userName);
    },
    {
      submission: {
        action: () => this.saveNames(),
        onInvalid: focusFirstError,
      },
    },
  );

  private async saveNames(): Promise<void> {
    this.namesFailure.set('');
    try {
      const { firstName, lastName } = await firstValueFrom(
        this.session.updateProfile(this.names()),
      );
      this.namesForm().reset({ firstName, lastName });
      this.namesSaved.set('Dados salvos.');
    } catch (error) {
      this.namesFailure.set(failureMessage(error, 'Não foi possível salvar. Tente de novo.'));
    }
  }
}
