import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, defer, of, throwError } from 'rxjs';
import { FIELD_LIMITS } from '../app/core/constants/field-limits';
import type { Category } from '../app/core/interfaces/category';
import type { Page, PageRequest } from '../app/core/interfaces/page';
import type { CategoriesService } from '../app/core/services/categories';
import { pageOf } from './page-of';

const INITIAL_NAMES = ['Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Lazer', 'Outros'];

/** API de categorias simulada, em memória, para os testes das telas. */
@Injectable()
export class FakeCategoriesService implements Pick<CategoriesService, keyof CategoriesService> {
  private categories: Category[] = INITIAL_NAMES.map((name, index) => ({
    id: String(index + 1),
    name,
  }));
  private nextId = INITIAL_NAMES.length + 1;

  list(page: PageRequest): Observable<Page<Category>> {
    return defer(() => of(pageOf(this.sorted(), page)));
  }

  options(): Observable<Category[]> {
    return defer(() => of(this.sorted()));
  }

  create(name: string): Observable<Category> {
    return defer(() => {
      if (this.categories.length >= FIELD_LIMITS.categoriesPerUser) return this.failWith(400);
      if (this.isTaken(name)) return this.failWith(409);

      const category = { id: String(this.nextId++), name: name.trim() };
      this.categories = [...this.categories, category];
      return of(category);
    });
  }

  rename(id: string, name: string): Observable<Category> {
    return defer(() => {
      if (!this.categories.some((item) => item.id === id)) return this.failWith(404);
      if (this.isTaken(name, id)) return this.failWith(409);

      const category = { id, name: name.trim() };
      this.categories = this.categories.map((item) => (item.id === id ? category : item));
      return of(category);
    });
  }

  remove(id: string): Observable<void> {
    return defer(() => {
      this.categories = this.categories.filter((item) => item.id !== id);
      return of(undefined);
    });
  }

  private sorted(): Category[] {
    return [...this.categories].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }

  /** Como na API, maiúsculas e acentos não diferenciam um nome do outro. */
  private isTaken(name: string, ignoredId?: string): boolean {
    const wanted = name.trim();
    return this.categories.some(
      (item) =>
        item.id !== ignoredId &&
        item.name.localeCompare(wanted, 'pt-BR', { sensitivity: 'base' }) === 0,
    );
  }

  private failWith(status: number): Observable<never> {
    return throwError(() => new HttpErrorResponse({ status }));
  }
}
