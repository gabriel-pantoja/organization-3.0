import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage, ThrottlerStorageService } from '@nestjs/throttler';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { PasswordLinkSender } from '../src/modules/auth/password-link.sender.js';
import { resetTestDatabase } from './database.js';
import { signUp } from './sign-up.js';

const unknownId = '00000000-0000-0000-0000-000000000000';

describe('Categories (e2e)', () => {
  let app: INestApplication<App>;
  let throttler: ThrottlerStorageService;
  let cookies: string[];
  const links = { send: vi.fn() };

  const server = () => request(app.getHttpServer());
  const list = (session = cookies) =>
    server().get('/api/categories').set('Cookie', session);
  const create = (body: object, session = cookies) =>
    server().post('/api/categories').set('Cookie', session).send(body);
  const rename = (id: string, body: object, session = cookies) =>
    server().patch(`/api/categories/${id}`).set('Cookie', session).send(body);
  const remove = (id: string, session = cookies) =>
    server().delete(`/api/categories/${id}`).set('Cookie', session);
  const names = async (session = cookies): Promise<string[]> =>
    (await list(session).expect(200)).body.map(
      ({ name }: { name: string }) => name,
    );

  const signUpAs = (email: string) =>
    signUp(app, links.send, { firstName: 'Maria', lastName: 'Silva', email });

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
    cookies = await signUpAs('maria@example.com');
  });

  afterAll(async () => {
    await app.close();
  });

  it('should start with the default categories, in order', async () => {
    expect(await names()).toEqual([
      'Alimentação',
      'Lazer',
      'Moradia',
      'Outros',
      'Saúde',
      'Transporte',
    ]);
  });

  it('should create, rename and delete a category', async () => {
    const { body: created } = await create({ name: '  Educação ' }).expect(201);
    expect(created).toEqual({ id: expect.any(String), name: 'Educação' });

    const renamed = await rename(created.id, { name: 'Estudos' }).expect(200);
    expect(renamed.body).toEqual({ id: created.id, name: 'Estudos' });

    await remove(created.id).expect(204);
    expect(await names()).not.toContain('Estudos');
    await remove(created.id).expect(404);
  });

  it('should reject a repeated name, ignoring case and accents', async () => {
    await create({ name: 'saude' }).expect(409);
    const { body: created } = await create({ name: 'Pets' }).expect(201);

    await rename(created.id, { name: 'LAZER' }).expect(409);
    await rename(created.id, { name: 'PETS' }).expect(200);
  });

  it.each([{}, { name: '  ' }, { name: null }, { name: 'a'.repeat(41) }])(
    'should not save %o',
    async (body) => {
      const { body: listed } = await list();

      await create(body).expect(400);
      await rename(listed[0].id, body).expect(400);
    },
  );

  it('should hide the categories of another user', async () => {
    const { body: created } = await create({ name: 'Pets' }).expect(201);
    const other = await signUpAs('joao@example.com');

    expect(await names(other)).not.toContain('Pets');
    await rename(created.id, { name: 'Outra' }, other).expect(404);
    await remove(created.id, other).expect(404);
    await create({ name: 'Pets' }, other).expect(201);
    expect(await names()).toContain('Pets');
  });

  it('should answer 400 to an id that is not a UUID', async () => {
    await rename('abc', { name: 'Pets' }).expect(400);
    await remove('abc').expect(400);
  });

  it('should refuse an invalid cookie', async () => {
    await list(['access_token=abc']).expect(401);
  });

  it('should require a session', async () => {
    await list([]).expect(401);
    await create({ name: 'Pets' }, []).expect(401);
    await rename(unknownId, { name: 'Pets' }, []).expect(401);
    await remove(unknownId, []).expect(401);
  });
});
