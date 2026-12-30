import { Component, input, output } from '@angular/core';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButton } from '@spartan-ng/helm/button';

/** Botão "Excluir" que só confirma depois de perguntar. */
@Component({
  selector: 'app-confirm-delete',
  imports: [HlmAlertDialogImports, HlmButton],
  templateUrl: './confirm-delete.html',
  styleUrl: './confirm-delete.css',
})
export class ConfirmDelete {
  /** Nome do que será excluído. */
  readonly name = input.required<string>();
  /** O que acontece ao confirmar. */
  readonly warning = input('Essa ação não pode ser desfeita.');
  readonly confirmed = output<void>();
}
