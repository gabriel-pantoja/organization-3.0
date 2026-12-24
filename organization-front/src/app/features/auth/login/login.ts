import { Component, linkedSignal, signal } from '@angular/core';
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';

@Component({
  selector: 'app-login',
  imports: [FormField, FormRoot, RouterLink, HlmButton, HlmInput, HlmCardImports, HlmFieldImports],
  templateUrl: './login.html',
})
export class Login {
  private readonly credentials = signal({ email: '', password: '' });

  /** Nada é enviado por enquanto: o aviso só diz que os dados passaram na validação. */
  protected readonly accepted = linkedSignal({
    source: this.credentials,
    computation: () => false,
  });

  protected readonly loginForm = form(
    this.credentials,
    (path) => {
      required(path.email, { message: 'Informe seu e-mail.' });
      email(path.email, { message: 'Digite um e-mail válido, como nome@exemplo.com.' });
      required(path.password, { message: 'Informe sua senha.' });
    },
    {
      submission: {
        action: async () => this.accepted.set(true),
        onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );
}
