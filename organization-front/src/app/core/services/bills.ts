import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Bill, BillInput, BillQuery } from '../interfaces/bill';
import type { Page, PageRequest } from '../interfaces/page';
import type { Payment } from '../interfaces/payment';

@Service()
export class BillsService {
  private readonly http = inject(HttpClient);

  /** Contas do mês: atrasadas, pendentes e pagas, por vencimento. */
  list(
    { month, status, categoryId }: BillQuery,
    { page, limit }: PageRequest,
  ): Observable<Page<Bill>> {
    const params = {
      month,
      page,
      limit,
      ...(status && { status }),
      ...(categoryId && { categoryId }),
    };
    return this.http.get<Page<Bill>>('/api/bills', { params });
  }

  get(id: string): Observable<Bill> {
    return this.http.get<Bill>(`/api/bills/${id}`);
  }

  create(input: BillInput): Observable<Bill> {
    return this.http.post<Bill>('/api/bills', input);
  }

  update(id: string, input: BillInput): Observable<Bill> {
    return this.http.patch<Bill>(`/api/bills/${id}`, input);
  }

  /** Com um pagamento, marca como paga; com `null`, desmarca. */
  setPayment(id: string, payment: Payment | null): Observable<Bill> {
    return this.http.patch<Bill>(`/api/bills/${id}`, { payment });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/bills/${id}`);
  }
}
