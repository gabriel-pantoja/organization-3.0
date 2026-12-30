import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BillNotFoundError } from './errors/bill-not-found.error.js';
import { Bill } from './entities/bill.entity.js';
import { CategoriesService } from '../categories/categories.service.js';
import { UnknownCategoryError } from './errors/unknown-category.error.js';
import { BillsService } from './bills.service.js';
import { FuturePaymentError } from './errors/future-payment.error.js';

describe('BillsService', () => {
  const bills = { findOneBy: vi.fn(), update: vi.fn(), delete: vi.fn() };
  const categories = { exists: vi.fn() };
  let service: BillsService;

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-15T12:00:00Z'));
    const moduleRef = await Test.createTestingModule({
      providers: [
        BillsService,
        { provide: getRepositoryToken(Bill), useValue: bills },
        { provide: CategoriesService, useValue: categories },
      ],
    }).compile();
    service = moduleRef.get(BillsService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const payment = {
    date: '2027-01-15',
    time: '14:30',
    method: 'pix' as const,
    bank: 'nubank' as const,
  };

  it.each([
    [
      'save the payment',
      payment,
      {
        paidAt: '2027-01-15',
        paidTime: '14:30',
        paymentMethod: 'pix',
        bank: 'nubank',
      },
    ],
    [
      'clear the payment',
      null,
      { paidAt: null, paidTime: null, paymentMethod: null, bank: null },
    ],
  ])('should %s', async (_, sent, expected) => {
    bills.findOneBy.mockResolvedValue({ id: 'bill-1' });

    await service.update('user-1', 'bill-1', { payment: sent });

    expect(bills.update).toHaveBeenCalledWith(
      { id: 'bill-1', userId: 'user-1' },
      expected,
    );
  });

  it('should refuse a payment in the future', async () => {
    bills.findOneBy.mockResolvedValue({ id: 'bill-1' });

    await expect(
      service.update('user-1', 'bill-1', {
        payment: { ...payment, date: '2027-01-16' },
      }),
    ).rejects.toThrow(FuturePaymentError);

    expect(bills.update).not.toHaveBeenCalled();
  });

  it('should not write when nothing was sent', async () => {
    bills.findOneBy.mockResolvedValue({ id: 'bill-1' });

    await service.update('user-1', 'bill-1', {});

    expect(bills.update).not.toHaveBeenCalled();
  });

  it('should refuse a category that is not from the user', async () => {
    bills.findOneBy.mockResolvedValue({ id: 'bill-1' });
    categories.exists.mockResolvedValue(false);

    await expect(
      service.update('user-1', 'bill-1', { categoryId: 'other' }),
    ).rejects.toThrow(UnknownCategoryError);

    expect(categories.exists).toHaveBeenCalledWith('user-1', 'other');
    expect(bills.update).not.toHaveBeenCalled();
  });

  it('should not find a missing bill', async () => {
    bills.findOneBy.mockResolvedValue(null);
    bills.delete.mockResolvedValue({ affected: 0 });

    await expect(service.findOne('user-1', 'bill-1')).rejects.toThrow(
      BillNotFoundError,
    );
    await expect(service.remove('user-1', 'bill-1')).rejects.toThrow(
      BillNotFoundError,
    );
  });
});
