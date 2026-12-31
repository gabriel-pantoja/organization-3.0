import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, Injector, afterNextRender, inject, signal } from '@angular/core';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { Observable, firstValueFrom } from 'rxjs';
import { FIELD_LIMITS } from '../../core/constants/field-limits';
import type { Category } from '../../core/interfaces/category';
import { CategoriesService } from '../../core/services/categories';
import { failureMessage } from '../../core/services/failure-message';
import { focusFirstError, requiredText } from '../../core/services/form-rules';
import { pagedList } from '../../core/services/paged-list';
import { InfiniteList } from '../../shared/components/infinite-list/infinite-list';
import { ConfirmDelete } from '../../shared/components/confirm-delete/confirm-delete';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { LoadError } from '../../shared/components/load-error/load-error';
import { Loading } from '../../shared/components/loading/loading';
import { PageHeader } from '../../shared/components/page-header/page-header';

const NAME_REQUIRED = 'Informe o nome da categoria.';

@Component({
  selector: 'app-categories',
  imports: [
    ConfirmDelete,
    EmptyState,
    FormField,
    FormRoot,
    HlmButton,
    HlmInput,
    HlmSpinner,
    HlmFieldImports,
    InfiniteList,
    LoadError,
    Loading,
    PageHeader,
  ],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
  host: { 'data-fill-screen': '' },
})
export class Categories {
  private readonly service = inject(CategoriesService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly categories = pagedList(
    () => null,
    (_, page) => this.service.list(page),
  );
  protected readonly failure = signal('');
  /** Confirmação de criação: a nova pode cair numa página ainda não carregada. */
  protected readonly notice = signal('');
  protected readonly renamingId = signal<string | null>(null);

  private readonly created = signal({ name: '' });
  private readonly renamed = signal({ name: '' });

  protected readonly createForm = form(
    this.created,
    (path) => requiredText(path.name, NAME_REQUIRED, FIELD_LIMITS.categoryName),
    {
      submission: {
        action: async () => {
          // A validação já cobre o nome: um 400 aqui é o limite por pessoa.
          const limit = `Você chegou ao limite de ${FIELD_LIMITS.categoriesPerUser} categorias.`;
          if (await this.run(this.service.create(this.created().name), limit)) {
            this.notice.set('Categoria criada.');
            this.createForm().reset({ name: '' });
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );

  protected readonly renameForm = form(
    this.renamed,
    (path) => requiredText(path.name, NAME_REQUIRED, FIELD_LIMITS.categoryName),
    {
      submission: {
        action: async () => {
          const id = this.renamingId()!;
          if (await this.run(this.service.rename(id, this.renamed().name))) {
            this.stopRename(id);
          }
        },
        onInvalid: focusFirstError,
      },
    },
  );

  protected startRename(category: Category): void {
    this.failure.set('');
    this.renameForm().reset({ name: category.name });
    this.renamingId.set(category.id);
    this.focus('#rename-category');
  }

  protected stopRename(id: string): void {
    this.renamingId.set(null);
    this.focus(`[data-rename="${id}"]`);
  }

  protected async remove(category: Category): Promise<void> {
    if (await this.run(this.service.remove(category.id))) {
      this.focus('#new-category');
    }
  }

  private async run(action: Observable<unknown>, invalidMessage?: string): Promise<boolean> {
    this.failure.set('');
    this.notice.set('');
    try {
      await firstValueFrom(action);
      this.categories.reload();
      return true;
    } catch (error) {
      const status = error instanceof HttpErrorResponse ? error.status : 0;
      this.failure.set(
        status === 409
          ? 'Já existe uma categoria com esse nome.'
          : (status === 400 && invalidMessage) ||
              failureMessage(error, 'Não foi possível concluir. Tente de novo.'),
      );
      return false;
    }
  }

  /** Leva o foco a um elemento que só existe depois da próxima renderização. */
  private focus(selector: string): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}
