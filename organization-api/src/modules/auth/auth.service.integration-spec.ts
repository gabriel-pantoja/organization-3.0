import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import argon2 from 'argon2';
import { resetTestDatabase } from '../../../test/database.js';
import { CoreModule } from '../../core/core.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { Bill } from '../bills/entities/bill.entity.js';
import { UsersService } from '../users/users.service.js';
import { AuthModule } from './auth.module.js';
import { AuthService } from './auth.service.js';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { PasswordTokenService } from './password-token.service.js';
import { SessionsService } from './sessions.service.js';

const password = 'current-password-123';

describe('AuthService (database)', () => {
  let moduleRef: TestingModule;
  let service: AuthService;
  let users: UsersService;
  let sessions: SessionsService;
  let userId: string;

  // Os dublês de falha são desfeitos em `afterEach`.
  const storedHash = async () => (await users.findPasswordHash(userId))!;
  const activeSessions = (): Promise<number> =>
    moduleRef
      .get(getRepositoryToken(RefreshToken))
      .createQueryBuilder('token')
      .where('token.revokedAt IS NULL')
      .getCount();

  beforeAll(async () => {
    await resetTestDatabase();
    moduleRef = await Test.createTestingModule({
      imports: [
        CoreModule,
        DatabaseModule,
        AuthModule,
        // `User` se relaciona com `Bill`, que o `AuthModule` não carrega.
        TypeOrmModule.forFeature([Bill]),
      ],
    }).compile();
    service = moduleRef.get(AuthService);
    users = moduleRef.get(UsersService);
    sessions = moduleRef.get(SessionsService);
  });

  beforeEach(async () => {
    await resetTestDatabase();
    ({ id: userId } = await users.create({
      firstName: 'Maria',
      lastName: 'Silva',
      email: 'maria@example.com',
    }));
    await users.updatePassword(userId, await argon2.hash(password));
    await sessions.start(userId);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await resetTestDatabase();
    await moduleRef.close();
  });

  it('should keep the password when the sessions cannot be ended', async () => {
    vi.spyOn(sessions, 'revokeAll').mockRejectedValueOnce(new Error('boom'));

    await expect(
      service.changePassword(userId, password, 'another-password-456'),
    ).rejects.toThrow('boom');

    await expect(argon2.verify(await storedHash(), password)).resolves.toBe(
      true,
    );
    expect(await activeSessions()).toBe(1);
  });

  it('should keep the link usable when the sessions cannot be ended', async () => {
    const { token, tokenId } = await moduleRef
      .get(PasswordTokenService)
      .create(userId);
    await users.setPasswordTokenId(userId, tokenId);
    vi.spyOn(sessions, 'revokeAll').mockRejectedValueOnce(new Error('boom'));

    await expect(
      service.setPassword(token, 'another-password-456'),
    ).rejects.toThrow('boom');

    await expect(argon2.verify(await storedHash(), password)).resolves.toBe(
      true,
    );
    await service.setPassword(token, 'another-password-456');
    expect(await activeSessions()).toBe(0);
  });
});
