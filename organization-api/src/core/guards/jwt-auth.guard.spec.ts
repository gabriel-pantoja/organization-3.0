import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { InvalidSessionError } from '../errors/invalid-session.error.js';
import type { SessionTokenService } from '../security/session-token.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

describe('JwtAuthGuard', () => {
  const reflector = { getAllAndOverride: vi.fn() };
  const tokens = { verifyAccess: vi.fn() };
  const guard = new JwtAuthGuard(
    reflector as unknown as Reflector,
    tokens as unknown as SessionTokenService,
  );
  const contextFor = (request: object) =>
    ({
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => request }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should let public routes through', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);

    await expect(guard.canActivate(contextFor({}))).resolves.toBe(true);
    expect(tokens.verifyAccess).not.toHaveBeenCalled();
  });

  it('should put the user of the cookie on the request', async () => {
    tokens.verifyAccess.mockResolvedValue({ userId: 'user-1' });
    const request = { cookies: { access_token: 'jwt' } };

    await guard.canActivate(contextFor(request));

    expect(tokens.verifyAccess).toHaveBeenCalledWith('jwt');
    expect(request).toHaveProperty('userId', 'user-1');
  });

  it('should refuse an invalid token', async () => {
    tokens.verifyAccess.mockRejectedValue(new InvalidSessionError());

    await expect(guard.canActivate(contextFor({}))).rejects.toThrow(
      InvalidSessionError,
    );
  });
});
