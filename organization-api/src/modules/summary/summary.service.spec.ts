import { Test } from '@nestjs/testing';
import { BillsService } from '../bills/bills.service.js';
import type { Bill } from '../bills/entities/bill.entity.js';
import { SummaryService } from './summary.service.js';

describe('SummaryService', () => {
  let service: SummaryService;
  const bills = { listDueBetween: vi.fn() };

  const bill = (
    dueDate: string,
    amountCents: number,
    paidAt: string | null = null,
  ) => ({ id: dueDate, dueDate, amountCents, paidAt }) as Bill;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-15T15:00:00Z'));
    bills.listDueBetween.mockReset().mockResolvedValue([]);

    const moduleRef = await Test.createTestingModule({
      providers: [SummaryService, { provide: BillsService, useValue: bills }],
    }).compile();
    service = moduleRef.get(SummaryService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should ask for five months back up to the end of the next one', async () => {
    await service.of('user-1');

    expect(bills.listDueBetween).toHaveBeenCalledWith(
      'user-1',
      '2026-08-01',
      '2027-02-28',
    );
  });

  it('should total the current month by status, with today pending', async () => {
    bills.listDueBetween.mockResolvedValue([
      bill('2026-12-10', 500),
      bill('2027-01-05', 1000),
      bill('2027-01-10', 200, '2027-01-09'),
      bill('2027-01-15', 30),
      bill('2027-02-08', 4),
    ]);

    const summary = await service.of('user-1');

    expect(summary.month).toBe('2027-01');
    expect(summary.totalCents).toBe(1230);
    expect(summary.totals).toEqual({ paid: 200, pending: 30, overdue: 1000 });
    expect(summary.overdue.map((item) => item.dueDate)).toEqual([
      '2026-12-10',
      '2027-01-05',
    ]);
    expect(summary.upcoming.map((item) => item.dueDate)).toEqual([
      '2027-01-15',
      '2027-02-08',
    ]);
  });

  it('should give six months of history, with zero where there are no bills', async () => {
    bills.listDueBetween.mockResolvedValue([
      bill('2026-08-31', 100),
      bill('2026-12-10', 500, '2026-12-10'),
      bill('2027-02-08', 4),
    ]);

    const { history } = await service.of('user-1');

    expect(history).toEqual([
      { month: '2026-08', cents: 100 },
      { month: '2026-09', cents: 0 },
      { month: '2026-10', cents: 0 },
      { month: '2026-11', cents: 0 },
      { month: '2026-12', cents: 500 },
      { month: '2027-01', cents: 0 },
    ]);
  });

  it('should limit the upcoming bills to five', async () => {
    bills.listDueBetween.mockResolvedValue(
      [16, 17, 18, 19, 20, 21].map((day) => bill(`2027-01-${day}`, 1)),
    );

    const { upcoming } = await service.of('user-1');

    expect(upcoming).toHaveLength(5);
    expect(upcoming.at(-1)?.dueDate).toBe('2027-01-20');
  });

  it('should give the five oldest overdue bills and count all of them', async () => {
    bills.listDueBetween.mockResolvedValue(
      [1, 2, 3, 4, 5, 6, 7].map((day) => bill(`2027-01-0${day}`, 10)),
    );

    const { overdue, overdueCount, totals } = await service.of('user-1');

    expect(overdue.map((item) => item.dueDate).at(-1)).toBe('2027-01-05');
    expect(overdue).toHaveLength(5);
    expect(overdueCount).toBe(7);
    expect(totals.overdue).toBe(70);
  });
});
