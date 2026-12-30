import { Component, inject, input, output, signal, viewChild } from '@angular/core';
import { FormField, FormRoot, form, required, validate } from '@angular/forms/signals';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialog, HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom } from 'rxjs';
import { BANK_NAMES, type Bank } from '../../../../core/enums/bank';
import { PAYMENT_METHOD_NAMES, type PaymentMethod } from '../../../../core/enums/payment-method';
import type { Bill } from '../../../../core/interfaces/bill';
import { BillsService } from '../../../../core/services/bills';
import { CalendarService } from '../../../../core/services/calendar';
import { failureMessage } from '../../../../core/services/failure-message';
import { focusFirstError } from '../../../../core/services/form-rules';

const EMPTY = { date: '', time: '', method: '', bank: '' };

const options = (names: Record<string, string>) =>
  Object.entries(names).map(([value, label]) => ({ value, label }));

/** Botão "Marcar como paga" e o modal que pede os dados do pagamento. */
@Component({
  selector: 'app-payment-dialog',
  imports: [
    FormField,
    FormRoot,
    HlmButton,
    HlmInput,
    HlmSpinner,
    HlmDialogImports,
    HlmFieldImports,
  ],
  templateUrl: './payment-dialog.html',
  styleUrl: './payment-dialog.css',
})
export class PaymentDialog {
  private readonly bills = inject(BillsService);
  private readonly calendar = inject(CalendarService);
  private readonly dialog = viewChild.required(HlmDialog);

  readonly bill = input.required<Bill>();
  readonly paid = output<void>();

  protected readonly methods = options(PAYMENT_METHOD_NAMES);
  protected readonly banks = options(BANK_NAMES);
  protected readonly failure = signal('');

  private readonly data = signal({ ...EMPTY });
  protected readonly paymentForm = form(
    this.data,
    (path) => {
      required(path.date, { message: 'Informe a data.' });
      validate(path.date, ({ value }) =>
        value() > this.calendar.today()
          ? { kind: 'future', message: 'A data não pode ser futura.' }
          : undefined,
      );
      required(path.time, { message: 'Informe a hora.' });
      required(path.method, { message: 'Escolha a forma de pagamento.' });
      required(path.bank, { message: 'Escolha o banco.' });
    },
    {
      submission: {
        action: () => this.save(),
        onInvalid: focusFirstError,
      },
    },
  );

  /** A cada abertura o formulário volta vazio, com o momento atual. */
  protected start(): void {
    this.failure.set('');
    this.paymentForm().reset({
      ...EMPTY,
      date: this.calendar.today(),
      time: this.calendar.timeNow(),
    });
  }

  private async save(): Promise<void> {
    const { date, time, method, bank } = this.data();
    // As seleções só oferecem os códigos aceitos, e `required` recusa o vazio.
    const payment = { date, time, method: method as PaymentMethod, bank: bank as Bank };

    this.failure.set('');
    try {
      await firstValueFrom(this.bills.setPayment(this.bill().id, payment));
      this.dialog().close();
      this.paid.emit();
    } catch (error) {
      this.failure.set(failureMessage(error, 'Não foi possível salvar. Tente de novo.'));
    }
  }
}
