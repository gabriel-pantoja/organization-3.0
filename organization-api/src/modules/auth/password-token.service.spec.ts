import { JwtService } from '@nestjs/jwt';
import { InvalidPasswordLinkError } from './errors/invalid-password-link.error.js';
import { PasswordTokenService } from './password-token.service.js';

const jwt = new JwtService({ secret: 'a'.repeat(32) });
const service = new PasswordTokenService(jwt);
const claims = { sub: 'user-1', jti: 'token-1', type: 'password' };

describe('PasswordTokenService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should verify a token it created', async () => {
    const { token, tokenId } = await service.create('user-1');

    await expect(service.verify(token)).resolves.toEqual({
      userId: 'user-1',
      tokenId,
    });
  });

  it('should expire after 24 hours', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T12:00:00Z'));
    const { token } = await service.create('user-1');

    vi.setSystemTime(new Date('2027-01-02T12:00:01Z'));

    await expect(service.verify(token)).rejects.toThrow(
      InvalidPasswordLinkError,
    );
  });

  it.each([
    ['of another type', () => jwt.signAsync({ ...claims, type: 'access' })],
    ['without jti', () => jwt.signAsync({ ...claims, jti: undefined })],
    [
      'signed with another secret',
      () => jwt.signAsync(claims, { secret: 'b'.repeat(32) }),
    ],
    ['that is not a JWT', () => Promise.resolve('abc')],
  ])('should reject a token %s', async (_, sign) => {
    await expect(service.verify(await sign())).rejects.toThrow(
      InvalidPasswordLinkError,
    );
  });
});
