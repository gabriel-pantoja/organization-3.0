import { Test } from '@nestjs/testing';
import argon2 from 'argon2';
import { DataSource } from 'typeorm';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';
import { InvalidCredentialsError } from './errors/invalid-credentials.error.js';
import { InvalidPasswordLinkError } from './errors/invalid-password-link.error.js';
import { PasswordLinkSender } from './password-link.sender.js';
import { PasswordTokenService } from './password-token.service.js';
import { SessionsService } from './sessions.service.js';
import { WrongCurrentPasswordError } from './errors/wrong-current-password.error.js';

const newUser = {
  firstName: 'Maria',
  lastName: 'Silva',
  email: 'maria@example.com',
};

describe('AuthService', () => {
  const users = {
    create: vi.fn(),
    setPasswordTokenId: vi.fn(),
    setPassword: vi.fn(),
    findForLogin: vi.fn(),
    findByEmail: vi.fn(),
    findPasswordHash: vi.fn(),
    updatePassword: vi.fn(),
  };
  const sessions = { start: vi.fn(), revokeAll: vi.fn() };
  const tokens = { create: vi.fn(), verify: vi.fn() };
  const links = { send: vi.fn() };
  const manager = {};
  const dataSource = { manager: { transaction: vi.fn() } };
  let service: AuthService;

  beforeEach(async () => {
    vi.resetAllMocks();
    dataSource.manager.transaction.mockImplementation(
      (work: (value: object) => unknown) => work(manager),
    );
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: users },
        { provide: PasswordTokenService, useValue: tokens },
        { provide: PasswordLinkSender, useValue: links },
        { provide: SessionsService, useValue: sessions },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('should register the user and deliver the password link', async () => {
    users.create.mockResolvedValue({ id: 'user-1', ...newUser });
    tokens.create.mockResolvedValue({ token: 'jwt', tokenId: 'token-1' });

    await service.register(newUser);

    expect(users.setPasswordTokenId).toHaveBeenCalledWith('user-1', 'token-1');
    expect(links.send).toHaveBeenCalledWith(newUser.email, 'jwt');
  });

  it('should save only the hash, for the user in the token', async () => {
    tokens.verify.mockResolvedValue({ userId: 'user-1', tokenId: 'token-1' });
    users.setPassword.mockResolvedValue(true);

    await service.setPassword('jwt', 'new-password');

    const [userId, tokenId, hash] = users.setPassword.mock.calls[0];
    expect([userId, tokenId]).toEqual(['user-1', 'token-1']);
    await expect(argon2.verify(hash, 'new-password')).resolves.toBe(true);
    expect(sessions.revokeAll).toHaveBeenCalledWith('user-1', manager);
  });

  it('should reject a used link', async () => {
    tokens.verify.mockResolvedValue({ userId: 'user-1', tokenId: 'token-1' });
    users.setPassword.mockResolvedValue(false);

    await expect(service.setPassword('jwt', 'new-password')).rejects.toThrow(
      InvalidPasswordLinkError,
    );
  });

  it('should deliver a new link to a registered e-mail', async () => {
    users.findByEmail.mockResolvedValue({ id: 'user-1', ...newUser });
    tokens.create.mockResolvedValue({ token: 'jwt', tokenId: 'token-2' });

    await service.requestPasswordLink(newUser.email);

    expect(users.setPasswordTokenId).toHaveBeenCalledWith('user-1', 'token-2');
    expect(links.send).toHaveBeenCalledWith(newUser.email, 'jwt');
  });

  it('should ignore an unknown e-mail', async () => {
    users.findByEmail.mockResolvedValue(null);

    await service.requestPasswordLink(newUser.email);

    expect(tokens.create).not.toHaveBeenCalled();
    expect(links.send).not.toHaveBeenCalled();
  });

  describe('changePassword', () => {
    beforeEach(async () => {
      users.findPasswordHash.mockResolvedValue(
        await argon2.hash('current-password'),
      );
    });

    it('should save the new hash and restart the sessions', async () => {
      await service.changePassword(
        'user-1',
        'current-password',
        'new-password',
      );

      const [userId, hash] = users.updatePassword.mock.calls[0];
      expect(userId).toBe('user-1');
      await expect(argon2.verify(hash, 'new-password')).resolves.toBe(true);
      expect(sessions.revokeAll).toHaveBeenCalledWith('user-1', manager);
      expect(sessions.start).toHaveBeenCalledWith('user-1');
    });

    it('should refuse a wrong current password', async () => {
      await expect(
        service.changePassword('user-1', 'wrong-password', 'new-password'),
      ).rejects.toThrow(WrongCurrentPasswordError);

      expect(users.updatePassword).not.toHaveBeenCalled();
      expect(sessions.revokeAll).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const password = 'right-password';
    let user: { id: string; passwordHash: string | null };

    beforeEach(async () => {
      user = { id: 'user-1', passwordHash: await argon2.hash(password) };
    });

    it('should open a session for the right password', async () => {
      users.findForLogin.mockResolvedValue(user);

      await service.login(newUser.email, password);

      expect(sessions.start).toHaveBeenCalledWith('user-1');
    });

    it.each([
      ['wrong password', () => user, 'wrong-password'],
      ['unknown e-mail', () => null, password],
      [
        'account without password',
        () => ({ ...user, passwordHash: null }),
        password,
      ],
    ])('should refuse a %s', async (_, found, attempt) => {
      users.findForLogin.mockResolvedValue(found());

      await expect(service.login(newUser.email, attempt)).rejects.toThrow(
        InvalidCredentialsError,
      );
      expect(sessions.start).not.toHaveBeenCalled();
    });
  });
});
