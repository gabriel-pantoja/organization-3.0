import { JwtService } from '@nestjs/jwt';
import { InvalidSessionError } from '../errors/invalid-session.error.js';
import { SessionTokenService } from './session-token.service.js';

const service = new SessionTokenService(
  new JwtService({ secret: 'a'.repeat(32) }),
);
const issued = () => ({
  userId: 'user-1',
  tokenId: 'token-1',
  familyId: 'family-1',
  expiresAt: new Date(Date.now() + 60 * 60 * 1000),
});

describe('SessionTokenService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should verify the tokens it signed', async () => {
    const { accessToken, refreshToken } = await service.sign(issued());

    await expect(service.verifyAccess(accessToken)).resolves.toEqual({
      userId: 'user-1',
    });
    await expect(service.verifyRefresh(refreshToken)).resolves.toEqual({
      userId: 'user-1',
      tokenId: 'token-1',
      familyId: 'family-1',
    });
  });

  it('should not take one kind of token for the other', async () => {
    const { accessToken, refreshToken } = await service.sign(issued());

    await expect(service.verifyAccess(refreshToken)).rejects.toThrow(
      InvalidSessionError,
    );
    await expect(service.verifyRefresh(accessToken)).rejects.toThrow(
      InvalidSessionError,
    );
  });

  it('should expire the access token after 15 minutes', async () => {
    vi.useFakeTimers();
    const { accessToken } = await service.sign(issued());

    vi.advanceTimersByTime(15 * 60 * 1000 + 1000);

    await expect(service.verifyAccess(accessToken)).rejects.toThrow(
      InvalidSessionError,
    );
  });
});
