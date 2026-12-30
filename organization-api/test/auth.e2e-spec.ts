import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage, ThrottlerStorageService } from '@nestjs/throttler';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PasswordLinkSender } from '../src/modules/auth/password-link.sender.js';
import { resetTestDatabase } from './database.js';

const newUser = {
  firstName: 'Maria',
  lastName: 'Silva',
  email: 'maria@example.com',
};
const password = 'new-password-123';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let throttler: ThrottlerStorageService;
  const links = { send: vi.fn() };

  const register = (body: object = newUser) =>
    request(app.getHttpServer()).post('/api/auth/register').send(body);
  const setPassword = (body: object) =>
    request(app.getHttpServer()).put('/api/auth/password').send(body);
  const login = (body: object = { email: newUser.email, password }) =>
    request(app.getHttpServer()).post('/api/auth/login').send(body);
  const post = (route: 'refresh' | 'logout', cookies: string[] = []) =>
    request(app.getHttpServer())
      .post(`/api/auth/${route}`)
      .set('Cookie', cookies);
  const me = (cookies: string[] = []) =>
    request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookies);
  const cookiesOf = (response: request.Response): string[] =>
    response.get('Set-Cookie') ?? [];
  const requestLink = (email: string) =>
    request(app.getHttpServer())
      .post('/api/auth/password-links')
      .send({ email });
  const sentToken = (): string => links.send.mock.lastCall?.[1];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordLinkSender)
      .useValue(links)
      .compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    throttler = app.get<ThrottlerStorageService>(ThrottlerStorage);
  });

  beforeEach(async () => {
    links.send.mockReset();
    // Zera os contadores do limite de requisições entre os testes.
    throttler.onApplicationShutdown();
    await resetTestDatabase();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/auth/register', () => {
    it('should return only the public fields', async () => {
      const response = await register({
        ...newUser,
        email: '  Maria@Example.com ',
        id: 'chosen-by-client',
        passwordHash: 'chosen-by-client',
      }).expect(201);

      expect(response.body).toEqual({ ...newUser, id: expect.any(String) });
      expect(response.body.id).not.toBe('chosen-by-client');
      expect(sentToken()).toEqual(expect.any(String));
    });

    it('should warn about a registered e-mail', async () => {
      await register().expect(201);

      const response = await register().expect(409);

      expect(response.body).toEqual({
        statusCode: 409,
        message: 'Este e-mail já está cadastrado.',
        error: 'Conflict',
      });
    });

    it.each([
      { ...newUser, firstName: '   ' },
      { ...newUser, lastName: undefined },
      { ...newUser, email: 'not-an-email' },
    ])('should reject invalid data %o', async (body) => {
      await register(body).expect(400);
    });
  });

  describe('PUT /api/auth/password', () => {
    beforeEach(async () => {
      await register().expect(201);
    });

    it('should accept the link only once', async () => {
      const token = sentToken();

      await setPassword({ token, password }).expect(204);
      await setPassword({ token, password }).expect(400);
    });

    it('should reject a tampered token', async () => {
      const [header, payload, signature] = sentToken().split('.');
      const forged = Buffer.from(
        JSON.stringify({
          ...JSON.parse(Buffer.from(payload, 'base64url').toString()),
          sub: 'another-user',
        }),
      ).toString('base64url');

      await setPassword({
        token: `${header}.${forged}.${signature}`,
        password,
      }).expect(400);
    });

    it('should require at least 8 characters', async () => {
      await setPassword({ token: sentToken(), password: '1234567' }).expect(
        400,
      );
    });
  });

  describe('session', () => {
    beforeEach(async () => {
      await register().expect(201);
    });

    it('should refuse login before the password is set', async () => {
      const response = await login().expect(401);

      expect(response.body).toEqual({
        statusCode: 401,
        message: 'E-mail ou senha incorretos.',
        error: 'Unauthorized',
      });
      expect(cookiesOf(response)).toEqual([]);
    });

    describe('with a password', () => {
      beforeEach(async () => {
        await setPassword({ token: sentToken(), password }).expect(204);
      });

      it('should send the tokens only in protected cookies', async () => {
        const response = await login({
          email: ' MARIA@example.com ',
          password,
        }).expect(200);

        expect(response.body).toEqual({ ...newUser, id: expect.any(String) });
        const [access, refresh] = cookiesOf(response);
        expect(access).toMatch(/^access_token=.+; Path=\/;.*HttpOnly/);
        expect(access).toContain('SameSite=Lax');
        expect(refresh).toMatch(
          /^refresh_token=.+; Path=\/api\/auth;.*HttpOnly/,
        );
      });

      it('should return the session user', async () => {
        const cookies = cookiesOf(await login().expect(200));

        const response = await me(cookies).expect(200);

        expect(response.body).toEqual({ ...newUser, id: expect.any(String) });
      });

      it('should protect me from a missing or invalid cookie', async () => {
        const [, refresh] = cookiesOf(await login().expect(200));

        await me().expect(401);
        await me(['access_token=abc']).expect(401);
        // Um refresh token não serve como access token.
        await me([refresh.replace('refresh_token', 'access_token')]).expect(
          401,
        );
      });

      it('should renew the session', async () => {
        const cookies = cookiesOf(await login().expect(200));

        const renewed = cookiesOf(await post('refresh', cookies).expect(204));

        expect(renewed[1]).not.toBe(cookies[1]);
        await me(renewed).expect(200);
        await post('refresh', renewed).expect(204);
      });

      it('should end the session on logout', async () => {
        const cookies = cookiesOf(await login().expect(200));

        const response = await post('logout', cookies).expect(204);

        expect(cookiesOf(response)).toEqual([
          expect.stringMatching(/^access_token=;/),
          expect.stringMatching(/^refresh_token=;/),
        ]);
        await post('refresh', cookies).expect(401);
      });

      it('should accept logout without a session', async () => {
        await post('logout').expect(204);
        await post('refresh').expect(401);
      });

      it('should limit login attempts', async () => {
        const wrong = { email: newUser.email, password: 'wrong-password' };
        for (let attempt = 0; attempt < 5; attempt++) {
          await login(wrong).expect(401);
        }

        const response = await login().expect(429);

        expect(response.body.error).toBe('Too Many Requests');
      });
    });
  });

  describe('POST /api/auth/password-links', () => {
    beforeEach(async () => {
      await register().expect(201);
    });

    it('should replace the password and end the sessions', async () => {
      const newPassword = 'another-password-456';
      await setPassword({ token: sentToken(), password }).expect(204);
      const cookies = cookiesOf(await login().expect(200));

      await requestLink(' MARIA@example.com ').expect(204);
      await setPassword({ token: sentToken(), password: newPassword }).expect(
        204,
      );

      await post('refresh', cookies).expect(401);
      await login().expect(401);
      await login({ email: newUser.email, password: newPassword }).expect(200);
    });

    it('should keep the password until the link is used', async () => {
      await setPassword({ token: sentToken(), password }).expect(204);

      await requestLink(newUser.email).expect(204);

      await login().expect(200);
    });

    it('should invalidate the previous link', async () => {
      const first = sentToken();

      await requestLink(newUser.email).expect(204);

      await setPassword({ token: first, password }).expect(400);
      await setPassword({ token: sentToken(), password }).expect(204);
    });

    it('should answer the same for an unknown e-mail', async () => {
      links.send.mockClear();

      const response = await requestLink('nobody@example.com').expect(204);

      expect(response.body).toEqual({});
      expect(links.send).not.toHaveBeenCalled();
    });

    it('should reject an invalid e-mail', async () => {
      await requestLink('not-an-email').expect(400);
    });
  });
});
