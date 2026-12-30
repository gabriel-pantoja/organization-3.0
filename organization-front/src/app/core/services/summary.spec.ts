import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { SummaryService } from './summary';

describe('SummaryService', () => {
  let service: SummaryService;
  let api: HttpTestingController;

  const summary = {
    month: '2030-01',
    totalCents: 1000,
    totals: { paid: 400, pending: 300, overdue: 300 },
    history: [{ month: '2030-01', cents: 1000 }],
    overdue: [],
    upcoming: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SummaryService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  it('gets the summary of the month from the API', async () => {
    const getting = firstValueFrom(service.get());

    const call = api.expectOne('/api/summary');
    expect(call.request.method).toBe('GET');
    call.flush(summary);

    expect(await getting).toEqual(summary);
  });
});
