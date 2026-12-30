import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Category } from '../interfaces/category';

@Service()
export class CategoriesService {
  private readonly http = inject(HttpClient);

  /** Em ordem alfabética. */
  list(): Observable<Category[]> {
    return this.http.get<Category[]>('/api/categories');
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
