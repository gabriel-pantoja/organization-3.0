import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { CategoriesService } from './categories';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let api: HttpTestingController;

  const category = { id: 'c1', name: 'Pets' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoriesService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  it('asks for a page of the categories', async () => {
    const answer = { items: [category], page: 1, limit: 20, total: 1 };
    const listing = firstValueFrom(service.list({ page: 1, limit: 20 }));

    const call = api.expectOne('/api/categories?page=1&limit=20');
    expect(call.request.method).toBe('GET');
    call.flush(answer);

    expect(await listing).toEqual(answer);
  });

  it('gets the options of the selects', async () => {
    const listing = firstValueFrom(service.options());

    api.expectOne('/api/categories/options').flush([category]);

    expect(await listing).toEqual([category]);
  });

  it('creates a category', () => {
    service.create('Pets').subscribe();

    const { request } = api.expectOne('/api/categories');
    expect(request.method).toBe('POST');
    expect(request.body).toEqual({ name: 'Pets' });
  });

  it('renames a category', () => {
    service.rename('c1', 'Animais').subscribe();

    const { request } = api.expectOne('/api/categories/c1');
    expect(request.method).toBe('PATCH');
    expect(request.body).toEqual({ name: 'Animais' });
  });

  it('removes a category', () => {
    service.remove('c1').subscribe();

    expect(api.expectOne('/api/categories/c1').request.method).toBe('DELETE');
  });

  it('passes failures on', async () => {
    const creating = firstValueFrom(service.create('Pets'));
    api.expectOne('/api/categories').flush(null, { status: 409, statusText: 'Conflict' });

    await expect(creating).rejects.toMatchObject({ status: 409 });
  });
});
