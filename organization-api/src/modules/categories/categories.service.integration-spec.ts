import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { resetTestDatabase } from '../../../test/database.js';
import { AppConfigModule } from '../../core/config/app-config.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';
import { Bill } from '../bills/entities/bill.entity.js';
import { UsersModule } from '../users/users.module.js';
import { UsersService } from '../users/users.service.js';
import { CATEGORY_LIMIT } from './categories.constants.js';
import { CategoriesModule } from './categories.module.js';
import { CategoryLimitReachedError } from './errors/category-limit-reached.error.js';
import { CategoriesService } from './categories.service.js';
import { CategoryNameTakenError } from './errors/category-name-taken.error.js';
import { CategoryNotFoundError } from './errors/category-not-found.error.js';

describe('CategoriesService (database)', () => {
  let moduleRef: TestingModule;
  let service: CategoriesService;
  let owner: string;
  let other: string;

  beforeAll(async () => {
    await resetTestDatabase();
    moduleRef = await Test.createTestingModule({
      imports: [
        AppConfigModule,
        DatabaseModule,
        UsersModule,
        CategoriesModule,
        // `User` se relaciona com estas, que os módulos acima não carregam.
        TypeOrmModule.forFeature([Bill, RefreshToken]),
      ],
    }).compile();
    service = moduleRef.get(CategoriesService);
    const users = moduleRef.get(UsersService);
    const name = { firstName: 'Maria', lastName: 'Silva' };
    owner = (await users.create({ ...name, email: 'maria@example.com' })).id;
    other = (await users.create({ ...name, email: 'joao@example.com' })).id;
  });

  afterAll(async () => {
    await resetTestDatabase();
    await moduleRef.close();
  });

  it('should repeat a name only between different users', async () => {
    await service.create(owner, 'Pets');

    await expect(service.create(owner, 'PETS')).rejects.toThrow(
      CategoryNameTakenError,
    );
    await expect(service.create(other, 'Pets')).resolves.toMatchObject({
      name: 'Pets',
    });
  });

  it('should page only the categories of the user, in order', async () => {
    const [first, total] = await service.list(owner, { page: 1, limit: 4 });
    const [second] = await service.list(owner, { page: 2, limit: 4 });
    const all = await service.options(owner);

    expect(total).toBe(all.length);
    expect([...first, ...second].map(({ id }) => id)).toEqual(
      all.slice(0, 8).map(({ id }) => id),
    );
  });

  it('should stop at the limit of categories per user', async () => {
    const existing = (await service.options(owner)).length;
    for (let index = existing; index < CATEGORY_LIMIT; index++) {
      await service.create(owner, `Categoria ${index}`);
    }

    await expect(service.create(owner, 'Uma a mais')).rejects.toThrow(
      CategoryLimitReachedError,
    );
    await expect(service.create(other, 'Uma a mais')).resolves.toBeDefined();
  });

  it('should not let another user reach a category', async () => {
    const { id } = await service.create(other, 'Viagem');

    await expect(service.exists(owner, id)).resolves.toBe(false);
    await expect(service.rename(owner, id, 'Outra')).rejects.toThrow(
      CategoryNotFoundError,
    );
    await expect(service.remove(owner, id)).rejects.toThrow(
      CategoryNotFoundError,
    );
    await expect(service.exists(other, id)).resolves.toBe(true);
  });
});
