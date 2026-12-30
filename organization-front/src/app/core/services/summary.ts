import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Summary } from '../interfaces/summary';

@Service()
export class SummaryService {
  private readonly http = inject(HttpClient);

  /** Resumo do mês atual, calculado pela API. */
  get(): Observable<Summary> {
    return this.http.get<Summary>('/api/summary');
  }
}
