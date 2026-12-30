import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { resetTestDatabase } from '../../../test/database.js';
import { AppConfigModule } from '../../core/config/app-config.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';
import { Bill } from '../bills/entities/bill.entity.js';
import { UsersModule } from '../users/users.module.js';
import { UsersService } from '../users/users.service.js';
import { CategoriesModule } from './categories.module.js';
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
