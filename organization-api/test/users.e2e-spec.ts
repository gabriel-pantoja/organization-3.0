import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage, ThrottlerStorageService } from '@nestjs/throttler';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PasswordLinkSender } from '../src/modules/auth/password-link.sender.js';
import { resetTestDatabase } from './database.js';
import { signUp, TEST_PASSWORD } from './sign-up.js';

const maria = {
  firstName: 'Maria',
  lastName: 'Silva',
  email: 'maria@example.com',
};
const joao = {
  firstName: 'João',
  lastName: 'Souza',
  email: 'joao@example.com',
};
const password = TEST_PASSWORD;
const newPassword = 'another-password-456';

describe('Users (e2e)', () => {
  let app: INestApplication<App>;
  let throttler: ThrottlerStorageService;
  let cookies: string[];
  const links = { send: vi.fn() };

  const server = () => request(app.getHttpServer());
  const cookiesOf = (response: request.Response): string[] =>
    response.get('Set-Cookie') ?? [];
  const login = (email: string, secret = password) =>
    server().post('/api/auth/login').send({ email, password: secret });
  const me = (session: string[]) =>
    server().get('/api/auth/me').set('Cookie', session);
  const refresh = (session: string[]) =>
    server().post('/api/auth/refresh').set('Cookie', session);
  const updateProfile = (body: object, session = cookies) =>
    server().patch('/api/users/me').set('Cookie', session).send(body);
  const changePassword = (body: object, session = cookies) =>
    server().patch('/api/users/me/password').set('Cookie', session).send(body);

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
    throttler.onApplicationShutdown();
    await resetTestDatabase();
    cookies = await signUp(app, links.send, maria);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('PATCH /api/users/me', () => {
    const profile = { firstName: 'Ana', lastName: 'Lima' };

    it('should change only the name of the session user', async () => {
      const other = await signUp(app, links.send, joao);
      const { body: otherUser } = await me(other).expect(200);

      const response = await updateProfile({
        firstName: '  Ana ',
        lastName: 'Lima',
        id: otherUser.id,
        email: 'changed@example.com',
      }).expect(200);

      expect(response.body).toEqual({
        ...profile,
        email: maria.email,
        id: expect.any(String),
      });
      expect(response.body.id).not.toBe(otherUser.id);
      expect((await me(other).expect(200)).body).toEqual(otherUser);
    });

    it.each([
      { ...profile, firstName: '   ' },
      { firstName: 'Ana' },
      { ...profile, lastName: null },
    ])('should reject invalid data %o', async (body) => {
      await updateProfile(body).expect(400);
    });

    it('should require a session', async () => {
      await updateProfile(profile, []).expect(401);
    });
  });

  describe('PATCH /api/users/me/password', () => {
    const change = { currentPassword: password, newPassword };

    it('should replace the password', async () => {
      await changePassword(change).expect(204);

      await login(maria.email).expect(401);
      await login(maria.email, newPassword).expect(200);
    });

    it('should keep this session and end the others', async () => {
      const phone = cookiesOf(await login(maria.email).expect(200));

      const renewed = cookiesOf(await changePassword(change).expect(204));

      await refresh(renewed).expect(204);
      await refresh(phone).expect(401);
      await refresh(cookies).expect(401);
    });

    it('should answer 400 to a wrong current password', async () => {
      const response = await changePassword({
        ...change,
        currentPassword: 'wrong-password',
      }).expect(400);

      expect(response.body.message).toBe('A senha atual está incorreta.');
      await login(maria.email).expect(200);
    });

    it('should require at least 8 characters', async () => {
      await changePassword({ ...change, newPassword: '1234567' }).expect(400);
    });

    it('should require a session', async () => {
      await changePassword(change, []).expect(401);
    });

    it('should limit attempts', async () => {
      const wrong = { ...change, currentPassword: 'wrong-password' };
      for (let attempt = 0; attempt < 5; attempt++) {
        await changePassword(wrong).expect(400);
      }

      await changePassword(change).expect(429);
    });
  });
});
