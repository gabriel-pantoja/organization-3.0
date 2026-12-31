import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { resetTestDatabase } from '../../../test/database.js';
import { AppConfigModule } from '../../core/config/app-config.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { UsersModule } from '../users/users.module.js';
import { UsersService } from '../users/users.service.js';
import { BillNotFoundError } from './errors/bill-not-found.error.js';
import type { BillStatus } from './bill-status.js';
import { Bill } from './entities/bill.entity.js';
import { BillsService } from './bills.service.js';

describe('BillsService (database)', () => {
  let moduleRef: TestingModule;
  let service: BillsService;
  let owner: string;
  let other: string;

  const add = (dueDate: string, userId = owner) =>
    service.create(userId, {
      description: dueDate,
      amountCents: 1000,
      dueDate,
    });
  const listPage = (page: number, limit: number, status?: BillStatus) =>
    service.list(owner, '2027-02', { page, limit }, { status });
  const dueDates = async (status?: BillStatus) =>
    (await listPage(1, 100, status))[0].map((bill) => bill.dueDate);
  const pay = (id: string) =>
    service.update(owner, id, {
      payment: {
        date: '2027-02-15',
        time: '09:05',
        method: 'boleto',
        bank: 'itau',
      },
    });

  beforeAll(async () => {
    await resetTestDatabase();
    moduleRef = await Test.createTestingModule({
      imports: [
        AppConfigModule,
        DatabaseModule,
        UsersModule,
        CategoriesModule,
        // `User` se relaciona com `RefreshToken`.
        TypeOrmModule.forFeature([Bill, RefreshToken]),
      ],
      providers: [BillsService],
    }).compile();
    service = moduleRef.get(BillsService);
    const users = moduleRef.get(UsersService);
    const name = { firstName: 'Maria', lastName: 'Silva' };
    owner = (await users.create({ ...name, email: 'maria@example.com' })).id;
    other = (await users.create({ ...name, email: 'joao@example.com' })).id;
  });

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-02-15T12:00:00Z'));
    await moduleRef.get(getRepositoryToken(Bill)).query('DELETE FROM bills');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await resetTestDatabase();
    await moduleRef.close();
  });

  it('should list only the month, from the first to the last day', async () => {
    for (const day of [
      '2027-02-28',
      '2027-01-31',
      '2027-02-01',
      '2027-03-01',
    ]) {
      await add(day);
    }

    expect(await dueDates()).toEqual(['2027-02-01', '2027-02-28']);
  });

  it('should filter by status, with today still pending', async () => {
    await add('2027-02-14');
    await add('2027-02-15');
    const { id } = await add('2027-02-20');
    await pay(id);
    expect(await service.findOne(owner, id)).toMatchObject({
      paidAt: '2027-02-15',
      paidTime: '09:05:00',
      paymentMethod: 'boleto',
      bank: 'itau',
    });

    expect(await dueDates('overdue')).toEqual(['2027-02-14']);
    expect(await dueDates('pending')).toEqual(['2027-02-15']);
    expect(await dueDates('paid')).toEqual(['2027-02-20']);
  });

  it('should order unpaid bills before paid ones, across pages', async () => {
    const paid = await add('2027-02-01');
    await pay(paid.id);
    for (const day of ['2027-02-20', '2027-02-10', '2027-02-25']) {
      await add(day);
    }

    const [first, total] = await listPage(1, 3);
    const [second] = await listPage(2, 3);

    expect(total).toBe(4);
    expect([...first, ...second].map((bill) => bill.dueDate)).toEqual([
      '2027-02-10',
      '2027-02-20',
      '2027-02-25',
      '2027-02-01',
    ]);
  });

  it('should neither repeat nor skip bills with the same due date', async () => {
    for (let index = 0; index < 5; index++) {
      await add('2027-02-10');
    }

    const pages = await Promise.all([1, 2, 3].map((page) => listPage(page, 2)));
    const ids = pages.flatMap(([bills]) => bills.map((bill) => bill.id));

    expect(new Set(ids).size).toBe(5);
    expect(ids).toHaveLength(5);
  });

  it('should list a date range, with both ends and only for the owner', async () => {
    for (const day of [
      '2027-03-31',
      '2027-01-31',
      '2027-02-01',
      '2027-04-01',
    ]) {
      await add(day);
    }
    await add('2027-02-10', other);

    const bills = await service.listDueBetween(
      owner,
      '2027-02-01',
      '2027-03-31',
    );

    expect(bills.map((bill) => bill.dueDate)).toEqual([
      '2027-02-01',
      '2027-03-31',
    ]);
  });

  it('should not let another user reach a bill', async () => {
    const { id } = await add('2027-02-10', other);

    expect(await dueDates()).toEqual([]);
    await expect(service.findOne(owner, id)).rejects.toThrow(BillNotFoundError);
    await expect(service.update(owner, id, { amountCents: 1 })).rejects.toThrow(
      BillNotFoundError,
    );
    await expect(service.remove(owner, id)).rejects.toThrow(BillNotFoundError);
    expect((await service.findOne(other, id)).amountCents).toBe(1000);
  });
});
