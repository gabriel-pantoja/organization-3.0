import { JwtModule } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { resetTestDatabase } from '../../../test/database.js';
import { AppConfigModule } from '../../core/config/app-config.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { Bill } from '../bills/entities/bill.entity.js';
import { UsersModule } from '../users/users.module.js';
import { UsersService } from '../users/users.service.js';
import { InvalidSessionError } from '../../core/errors/invalid-session.error.js';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { SessionTokenService } from '../../core/security/session-token.service.js';
import { SessionsService } from './sessions.service.js';

describe('SessionsService', () => {
  let moduleRef: TestingModule;
  let service: SessionsService;
  let tokens: SessionTokenService;
  let users: UsersService;
  let userId: string;

  const later = (ms: number) => vi.setSystemTime(Date.now() + ms);
  const idOf = async (refreshToken: string) =>
    (await tokens.verifyRefresh(refreshToken)).tokenId;
  const expectRejected = (refreshToken: string) =>
    expect(service.refresh(refreshToken)).rejects.toThrow(InvalidSessionError);

  beforeAll(async () => {
    await resetTestDatabase();
    moduleRef = await Test.createTestingModule({
      imports: [
        AppConfigModule,
        DatabaseModule,
        UsersModule,
        // `Bill` entra porque `User` se relaciona com ela.
        TypeOrmModule.forFeature([RefreshToken, Bill]),
        JwtModule.register({ secret: 'a'.repeat(32) }),
      ],
      providers: [SessionsService, SessionTokenService],
    }).compile();
    service = moduleRef.get(SessionsService);
    tokens = moduleRef.get(SessionTokenService);
    users = moduleRef.get(UsersService);
  });

  beforeEach(async () => {
    await resetTestDatabase();
    ({ id: userId } = await users.create({
      firstName: 'Maria',
      lastName: 'Silva',
      email: 'maria@example.com',
    }));
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await resetTestDatabase();
    await moduleRef.close();
  });

  it('should replace the refresh token on each renewal', async () => {
    const first = await service.start(userId);

    const second = await service.refresh(first.refreshToken);

    expect(await idOf(second.refreshToken)).not.toBe(
      await idOf(first.refreshToken),
    );
    await expect(service.refresh(second.refreshToken)).resolves.toBeDefined();
  });

  it('should give simultaneous calls the same new token', async () => {
    const { refreshToken } = await service.start(userId);

    const [a, b] = await Promise.all([
      service.refresh(refreshToken),
      service.refresh(refreshToken),
    ]);

    expect(await idOf(a.refreshToken)).toBe(await idOf(b.refreshToken));
  });

  it('should end the whole session when an old token comes back', async () => {
    const first = await service.start(userId);
    const second = await service.refresh(first.refreshToken);

    later(11_000);

    await expectRejected(first.refreshToken);
    await expectRejected(second.refreshToken);
  });

  it('should not reopen a logged out session within the grace time', async () => {
    const first = await service.start(userId);
    const second = await service.refresh(first.refreshToken);

    await service.end(second.refreshToken);

    await expectRejected(first.refreshToken);
    await expectRejected(second.refreshToken);
  });

  it('should keep other sessions on logout, but not on revokeAll', async () => {
    const phone = await service.start(userId);
    const computer = await service.start(userId);

    await service.end(phone.refreshToken);
    const renewed = await service.refresh(computer.refreshToken);
    await service.revokeAll(userId);

    await expectRejected(renewed.refreshToken);
  });

  it('should expire after 7 days without use', async () => {
    const { refreshToken } = await service.start(userId);

    later(7 * 24 * 60 * 60 * 1000 + 1000);

    await expectRejected(refreshToken);
  });
});
