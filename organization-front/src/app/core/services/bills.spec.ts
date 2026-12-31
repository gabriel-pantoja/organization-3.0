import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Bank } from '../enums/bank';
import { PaymentMethod } from '../enums/payment-method';
import { BillsService } from './bills';

describe('BillsService', () => {
  let service: BillsService;
  let api: HttpTestingController;

  const input = { description: 'Luz', amountCents: 100, dueDate: '2030-01-10', categoryId: null };
  const bill = {
    ...input,
    id: 'a1',
    paidAt: null,
    paidTime: null,
    paymentMethod: null,
    bank: null,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BillsService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  it('asks for a page of the month, without empty filters', async () => {
    const answer = { items: [bill], page: 1, limit: 20, total: 1 };
    const listing = firstValueFrom(
      service.list({ month: '2030-01', status: '', categoryId: '' }, { page: 1, limit: 20 }),
    );

    const call = api.expectOne('/api/bills?month=2030-01&page=1&limit=20');
    expect(call.request.method).toBe('GET');
    call.flush(answer);

    expect(await listing).toEqual(answer);
  });

  it('sends the filters of the list', () => {
    service
      .list({ month: '2030-01', status: 'paid', categoryId: 'c1' }, { page: 2, limit: 20 })
      .subscribe();

    api.expectOne('/api/bills?month=2030-01&page=2&limit=20&status=paid&categoryId=c1');
  });

  it('gets one bill', async () => {
    const getting = firstValueFrom(service.get('a1'));

    const call = api.expectOne('/api/bills/a1');
    expect(call.request.method).toBe('GET');
    call.flush(bill);

    expect(await getting).toEqual(bill);
  });

  it('creates a bill', () => {
    service.create(input).subscribe();

    const { request } = api.expectOne('/api/bills');
    expect(request.method).toBe('POST');
    expect(request.body).toEqual(input);
  });

  it('updates a bill', () => {
    service.update('a1', input).subscribe();

    const { request } = api.expectOne('/api/bills/a1');
    expect(request.method).toBe('PATCH');
    expect(request.body).toEqual(input);
  });

  it('sends the payment, or null to unmark', () => {
    const payment = {
      date: '2030-01-10',
      time: '14:30',
      method: PaymentMethod.Pix,
      bank: Bank.Nubank,
    };
    for (const sent of [payment, null]) {
      service.setPayment('a1', sent).subscribe();

      const { request } = api.expectOne('/api/bills/a1');
      expect(request.method).toBe('PATCH');
      expect(request.body).toEqual({ payment: sent });
    }
  });

  it('removes a bill', () => {
    service.remove('a1').subscribe();

    expect(api.expectOne('/api/bills/a1').request.method).toBe('DELETE');
  });

  it('passes failures on', async () => {
    const getting = firstValueFrom(service.get('a1'));
    api.expectOne('/api/bills/a1').flush(null, { status: 404, statusText: 'Not Found' });

    await expect(getting).rejects.toMatchObject({ status: 404 });
  });
});
