import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormField, FormRoot, form, required, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { firstValueFrom, forkJoin, of } from 'rxjs';
import { FIELD_LIMITS } from '../../core/constants/field-limits';
import type { Bill } from '../../core/interfaces/bill';
import type { Category } from '../../core/interfaces/category';
import { BillsService } from '../../core/services/bills';
import { CategoriesService } from '../../core/services/categories';
import { failureMessage } from '../../core/services/failure-message';
import { focusFirstError, requiredText } from '../../core/services/form-rules';
import { LoadError } from '../../shared/components/load-error/load-error';
import { Loading } from '../../shared/components/loading/loading';
import { formatCents } from '../../shared/components/money/money';
import { maskAmount, toAmountText, toCents } from '../../shared/components/money/amount';
import { PageHeader } from '../../shared/components/page-header/page-header';

const EMPTY = { description: '', amount: '', dueDate: '', categoryId: '' };

/** Campos do formulário para uma conta já gravada. */
function toFields(bill: Bill, categories: Category[]) {
  return {
    description: bill.description,
    amount: toAmountText(bill.amountCents),
    dueDate: bill.dueDate,
    // Categoria que não existe mais vira "Sem categoria".
    categoryId: categories.find((item) => item.id === bill.categoryId)?.id ?? '',
  };
}

/** Cadastro e edição de um débito. */
@Component({
  selector: 'app-bill-form',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    HlmButton,
    HlmInput,
    HlmSpinner,
    HlmFieldImports,
    LoadError,
    Loading,
    PageHeader,
  ],
  templateUrl: './bill-form.html',
  styleUrl: './bill-form.css',
})
export class BillForm {
  private readonly bills = inject(BillsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly router = inject(Router);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  protected readonly editing = this.id !== null;
  protected readonly failure = signal('');

  /** A conta só é mostrada com as categorias, para nenhuma se perder ao salvar. */
  protected readonly screen = rxResource({
    stream: () =>
      forkJoin({
        categories: this.categoriesService.options(),
        bill: this.id === null ? of(null) : this.bills.get(this.id),
      }),
  });
  protected readonly categories = computed(() =>
    this.screen.hasValue() ? this.screen.value().categories : [],
  );
  /** Id inexistente (404) ou mal formado (400). */
  protected readonly notFound = computed(() => {
    const error: unknown = this.screen.error();
    return error instanceof HttpErrorResponse && [400, 404].includes(error.status);
  });
  /** Mês para onde "Cancelar" volta. */
  protected readonly cancelParams = computed(() => {
    const bill = this.screen.hasValue() ? this.screen.value().bill : null;
    return bill ? { month: bill.dueDate.slice(0, 7) } : {};
  });

  private readonly data = linkedSignal(() => {
    if (!this.screen.hasValue()) return EMPTY;

    const { bill, categories } = this.screen.value();
    return bill ? toFields(bill, categories) : EMPTY;
  });

  protected readonly billForm = form(
    this.data,
    (path) => {
      requiredText(path.description, 'Informe a descrição.', FIELD_LIMITS.billDescription);
      required(path.amount, { message: 'Informe o valor.' });
      validate(path.amount, ({ value }) => {
        if (!value()) return undefined;

        const cents = toCents(value());
        if (!cents) {
          return { kind: 'amount', message: 'Digite um valor maior que zero, como 1.234,56.' };
        }
        return cents > FIELD_LIMITS.amountCents
          ? {
              kind: 'amountLimit',
              message: `O valor máximo é ${formatCents(FIELD_LIMITS.amountCents)}.`,
            }
          : undefined;
      });
      required(path.dueDate, { message: 'Informe o vencimento.' });
    },
    {
      submission: {
        action: () => this.save(),
        onInvalid: focusFirstError,
      },
    },
  );

  /** Escreve no campo e no modelo, qualquer que seja a ordem em que o `formField` leia o evento. */
  protected formatAmount(field: HTMLInputElement): void {
    field.value = maskAmount(field.value);
    this.billForm.amount().value.set(field.value);
  }

  private async save(): Promise<void> {
    const { description, amount, dueDate, categoryId } = this.data();
    const input = {
      description: description.trim(),
      amountCents: toCents(amount)!,
      dueDate,
      categoryId: categoryId || null,
    };

    this.failure.set('');
    try {
      await firstValueFrom(
        this.id === null ? this.bills.create(input) : this.bills.update(this.id, input),
      );
      await this.router.navigate(['/bills'], { queryParams: { month: dueDate.slice(0, 7) } });
    } catch (error) {
      this.failure.set(failureMessage(error, 'Não foi possível salvar. Tente de novo.'));
    }
  }
}
