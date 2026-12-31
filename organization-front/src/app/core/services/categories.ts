import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Category } from '../interfaces/category';
import type { Page, PageRequest } from '../interfaces/page';

@Service()
export class CategoriesService {
  private readonly http = inject(HttpClient);

  /** Uma página, em ordem alfabética. */
  list({ page, limit }: PageRequest): Observable<Page<Category>> {
    return this.http.get<Page<Category>>('/api/categories', { params: { page, limit } });
  }

  /** Todas, para os campos de seleção. */
  options(): Observable<Category[]> {
    return this.http.get<Category[]>('/api/categories/options');
  }

  create(name: string): Observable<Category> {
    return this.http.post<Category>('/api/categories', { name });
  }

  rename(id: string, name: string): Observable<Category> {
    return this.http.patch<Category>(`/api/categories/${id}`, { name });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/categories/${id}`);
  }
}
