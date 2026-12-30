import { DataSource } from 'typeorm';
import { resetTestDatabase } from '../../../test/database.js';
import { RefreshToken } from '../../modules/auth/entities/refresh-token.entity.js';
import { Bill } from '../../modules/bills/entities/bill.entity.js';
import { validate } from '../../core/config/env.validation.js';
import { Category } from '../../modules/categories/entities/category.entity.js';
import { User } from '../../modules/users/entities/user.entity.js';
import { databaseOptions } from '../database-options.js';
import {
  SEED_BILL_OWNERS,
  SEED_BILLS_PER_USER,
  seedBills,
} from './bills.seed.js';
import { seedUsers } from './users.seed.js';

describe('seedBills', () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    await resetTestDatabase();
    dataSource = new DataSource({
      ...databaseOptions(validate(process.env)),
      entities: [User, Category, Bill, RefreshToken],
    });
    await dataSource.initialize();
    await seedUsers(dataSource);
  });

  afterAll(async () => {
    await dataSource.query('DELETE FROM users');
    await dataSource.destroy();
  });

  it('should create the example bills only once', async () => {
    expect(await seedBills(dataSource)).toBe(
      SEED_BILL_OWNERS.length * SEED_BILLS_PER_USER,
    );
    expect(await seedBills(dataSource)).toBe(0);
  });
});
