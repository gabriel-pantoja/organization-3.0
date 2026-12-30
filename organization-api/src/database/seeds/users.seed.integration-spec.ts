import argon2 from 'argon2';
import { DataSource } from 'typeorm';
import { resetTestDatabase } from '../../../test/database.js';
import { validate } from '../../core/config/env.validation.js';
import { RefreshToken } from '../../modules/auth/entities/refresh-token.entity.js';
import { Bill } from '../../modules/bills/entities/bill.entity.js';
import { Category } from '../../modules/categories/entities/category.entity.js';
import { User } from '../../modules/users/entities/user.entity.js';
import { databaseOptions } from '../database-options.js';
import { SEED_PASSWORD, SEED_USERS, seedUsers } from './users.seed.js';

describe('seedUsers', () => {
  let dataSource: DataSource;

  const findByEmail = (email: string) =>
    dataSource.getRepository(User).findOne({
      where: { email },
      select: { id: true, firstName: true, passwordHash: true },
    });

  beforeAll(async () => {
    await resetTestDatabase();
    dataSource = new DataSource({
      ...databaseOptions(validate(process.env)),
      entities: [User, Category, Bill, RefreshToken],
    });
    await dataSource.initialize();
  });

  afterAll(async () => {
    await dataSource.query('DELETE FROM users');
    await dataSource.destroy();
  });

  it('should create the accounts once, keeping later changes', async () => {
    expect(await seedUsers(dataSource)).toBe(SEED_USERS.length);
    await dataSource
      .getRepository(User)
      .update({ email: 'ana.souza@example.com' }, { firstName: 'Aninha' });

    expect(await seedUsers(dataSource)).toBe(0);
    const ana = await findByEmail('ana.souza@example.com');
    expect(ana?.firstName).toBe('Aninha');
    await expect(
      argon2.verify(ana!.passwordHash!, SEED_PASSWORD),
    ).resolves.toBe(true);
    expect(
      (await findByEmail('elisa.martins@example.com'))?.passwordHash,
    ).toBeNull();
  });
});
