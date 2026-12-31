import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { resetTestDatabase } from '../../../test/database.js';
import { AppConfigModule } from '../../core/config/app-config.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';
import { Bill } from '../bills/entities/bill.entity.js';
import { CategoriesService } from '../categories/categories.service.js';
import { DEFAULT_CATEGORIES } from '../categories/categories.constants.js';
import { EmailAlreadyRegisteredError } from './errors/email-already-registered.error.js';
import { User } from './entities/user.entity.js';
import { UsersModule } from './users.module.js';
import { UsersService } from './users.service.js';

const newUser = {
  firstName: 'Maria',
  lastName: 'Silva',
  email: 'maria@example.com',
};

describe('UsersService', () => {
  let moduleRef: TestingModule;
  let service: UsersService;
  let repository: Repository<User>;

  const findWithSecrets = (id: string) =>
    repository.findOne({
      where: { id },
      select: { passwordHash: true, passwordTokenId: true },
    });

  beforeAll(async () => {
    await resetTestDatabase();
    moduleRef = await Test.createTestingModule({
      imports: [
        AppConfigModule,
        DatabaseModule,
        UsersModule,
        // `User` se relaciona com `Bill`, que o `UsersModule` não carrega.
        TypeOrmModule.forFeature([Bill, RefreshToken]),
      ],
    }).compile();
    service = moduleRef.get(UsersService);
    repository = moduleRef.get(getRepositoryToken(User));
  });

  afterEach(async () => {
    await repository.query('DELETE FROM users');
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('should create a user without password', async () => {
    const user = await service.create(newUser);

    expect(user.id).toEqual(expect.any(String));
    expect((await findWithSecrets(user.id))?.passwordHash).toBeNull();
  });

  it('should give the new user the default categories', async () => {
    const { id } = await service.create(newUser);

    const names = (await moduleRef.get(CategoriesService).options(id)).map(
      ({ name }) => name,
    );
    expect(names.sort()).toEqual([...DEFAULT_CATEGORIES].sort());
  });

  it('should not keep a user whose categories failed', async () => {
    const spy = vi
      .spyOn(moduleRef.get(CategoriesService), 'createDefaults')
      .mockRejectedValueOnce(new Error('boom'));

    await expect(service.create(newUser)).rejects.toThrow('boom');

    expect(await repository.count()).toBe(0);
    spy.mockRestore();
  });

  it('should reject a repeated e-mail, ignoring case', async () => {
    await service.create(newUser);

    await expect(
      service.create({ ...newUser, email: 'MARIA@example.com' }),
    ).rejects.toThrow(EmailAlreadyRegisteredError);
  });

  it('should accept the password link only once, even concurrently', async () => {
    const { id } = await service.create(newUser);
    await service.setPasswordTokenId(id, 'token-1');

    const results = await Promise.all([
      service.setPassword(id, 'token-1', 'hash-a'),
      service.setPassword(id, 'token-1', 'hash-b'),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
    expect((await findWithSecrets(id))?.passwordTokenId).toBeNull();
  });

  it('should refuse a replaced link', async () => {
    const { id } = await service.create(newUser);
    await service.setPasswordTokenId(id, 'token-1');
    await service.setPasswordTokenId(id, 'token-2');

    expect(await service.setPassword(id, 'token-1', 'hash')).toBe(false);
  });
});
