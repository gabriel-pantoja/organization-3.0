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

const bill = {
  description: 'Aluguel',
  amountCents: 150000,
  dueDate: '2027-01-10',
};
const payment = {
  date: '2026-01-10',
  time: '14:30',
  method: 'pix',
  bank: 'nubank',
};
const unpaidFields = {
  paidAt: null,
  paidTime: null,
  paymentMethod: null,
  bank: null,
};
const unknownId = '00000000-0000-0000-0000-000000000000';

describe('Bills (e2e)', () => {
  let app: INestApplication<App>;
  let throttler: ThrottlerStorageService;
  let cookies: string[];
  const links = { send: vi.fn() };

  const server = () => request(app.getHttpServer());
  const create = (body: object = bill, session = cookies) =>
    server().post('/api/bills').set('Cookie', session).send(body);
  const list = (query: string, session = cookies) =>
    server().get(`/api/bills${query}`).set('Cookie', session);
  const find = (id: string, session = cookies) =>
    server().get(`/api/bills/${id}`).set('Cookie', session);
  const update = (id: string, body: object, session = cookies) =>
    server().patch(`/api/bills/${id}`).set('Cookie', session).send(body);
  const remove = (id: string, session = cookies) =>
    server().delete(`/api/bills/${id}`).set('Cookie', session);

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

  it('should create, list, change, pay and delete a bill', async () => {
    const { body: created } = await create({
      ...bill,
      description: '  Aluguel ',
    }).expect(201);
    expect(created).toEqual({
      ...bill,
      id: expect.any(String),
      categoryId: null,
      ...unpaidFields,
    });

    const { body: listed } = await list('?month=2027-01').expect(200);
    expect(listed).toEqual({
      items: [created],
      page: 1,
      limit: 20,
      total: 1,
    });

    const changed = await update(created.id, { amountCents: 160000 }).expect(
      200,
    );
    expect(changed.body).toEqual({ ...created, amountCents: 160000 });

    const paid = await update(created.id, { payment }).expect(200);
    expect(paid.body).toMatchObject({
      paidAt: '2026-01-10',
      paidTime: '14:30',
      paymentMethod: 'pix',
      bank: 'nubank',
    });
    expect((await list('?month=2027-01&status=paid')).body.total).toBe(1);

    const unpaid = await update(created.id, { payment: null }).expect(200);
    expect(unpaid.body).toMatchObject(unpaidFields);

    await remove(created.id).expect(204);
    await find(created.id).expect(404);
  });

  it('should ignore an owner or payment date sent by the client', async () => {
    const other = await signUpAs('joao@example.com');
    const { body: otherUser } = await server()
      .get('/api/auth/me')
      .set('Cookie', other)
      .expect(200);

    await create({
      ...bill,
      userId: otherUser.id,
      paidAt: '2027-01-01',
    }).expect(201);

    expect((await list('?month=2027-01', other)).body.items).toEqual([]);
    expect((await list('?month=2027-01')).body.items).toEqual([
      expect.objectContaining({ paidAt: null }),
    ]);
  });

  it.each([
    { ...bill, description: '  ' },
    { ...bill, amountCents: 0 },
    { ...bill, amountCents: 10.5 },
    { ...bill, amountCents: '100' },
    { ...bill, amountCents: 2147483648 },
    { ...bill, dueDate: '2027-02-30' },
    { ...bill, dueDate: '2027-01-10T12:00:00Z' },
    { ...bill, dueDate: undefined },
    { ...bill, categoryId: 'moradia' },
    { ...bill, categoryId: unknownId },
  ])('should not create %o', async (body) => {
    await create(body).expect(400);
  });

  it.each([
    { description: null },
    { amountCents: null },
    { dueDate: null },
    { payment: 'yes' },
    { payment: [] },
    { payment: {} },
    { payment: { ...payment, bank: undefined } },
    { payment: { ...payment, bank: 'outro' } },
    { payment: { ...payment, method: 'dinheiro' } },
    { payment: { ...payment, time: '25:00' } },
    { payment: { ...payment, date: '2026-02-30' } },
    { payment: { ...payment, date: '2999-01-01' } },
  ])('should not change a bill with %o', async (body) => {
    const { body: created } = await create().expect(201);

    await update(created.id, body).expect(400);
  });

  it.each([
    '',
    '?month=2027-13',
    '?month=2027-01&status=late',
    '?month=2027-01&page=0',
    '?month=2027-01&page=1.5',
    '?month=2027-01&page=a',
    '?month=2027-01&page=1000001',
    '?month=2027-01&limit=0',
    '?month=2027-01&limit=101',
  ])('should reject the list query "%s"', async (query) => {
    await list(query).expect(400);
  });

  it('should page the list and keep the total', async () => {
    for (const day of ['10', '11', '12']) {
      await create({ ...bill, dueDate: `2027-01-${day}` }).expect(201);
    }

    const { body } = await list('?month=2027-01&page=2&limit=2').expect(200);

    expect(body).toMatchObject({ page: 2, limit: 2, total: 3 });
    expect(body.items).toEqual([
      expect.objectContaining({ dueDate: '2027-01-12' }),
    ]);
    expect((await list('?month=2027-01&page=3&limit=2')).body.items).toEqual(
      [],
    );
  });

  it('should hide the bills of another user', async () => {
    const { body: created } = await create().expect(201);
    const other = await signUpAs('joao@example.com');

    expect((await list('?month=2027-01', other)).body).toMatchObject({
      items: [],
      total: 0,
    });
    await find(created.id, other).expect(404);
    await update(created.id, { amountCents: 1 }, other).expect(404);
    await remove(created.id, other).expect(404);
    expect((await find(created.id).expect(200)).body).toEqual(created);
  });

  it('should set, filter and clear the category of a bill', async () => {
    const { body: categories } = await server()
      .get('/api/categories/options')
      .set('Cookie', cookies)
      .expect(200);
    const categoryId: string = categories[0].id;
    const { body: created } = await create({ ...bill, categoryId }).expect(201);
    await create().expect(201);

    const query = `?month=2027-01&categoryId=${categoryId}`;
    expect((await list(query)).body.items).toEqual([created]);

    const cleared = await update(created.id, { categoryId: null }).expect(200);
    expect(cleared.body.categoryId).toBeNull();
    expect((await list(query)).body.items).toEqual([]);
  });

  it('should keep the bills of a deleted category', async () => {
    const { body: categories } = await server()
      .get('/api/categories/options')
      .set('Cookie', cookies);
    const categoryId: string = categories[0].id;
    const { body: created } = await create({ ...bill, categoryId }).expect(201);

    await server()
      .delete(`/api/categories/${categoryId}`)
      .set('Cookie', cookies)
      .expect(204);

    expect((await find(created.id).expect(200)).body).toEqual({
      ...created,
      categoryId: null,
    });
  });

  it('should not use the category of another user', async () => {
    const other = await signUpAs('joao@example.com');
    const { body: categories } = await server()
      .get('/api/categories/options')
      .set('Cookie', other);
    const categoryId: string = categories[0].id;
    const { body: created } = await create().expect(201);

    await create({ ...bill, categoryId }).expect(400);
    await update(created.id, { categoryId }).expect(400);
  });

  it('should answer 400 to an id that is not a UUID', async () => {
    await find('abc').expect(400);
    await update('abc', { amountCents: 1 }).expect(400);
    await remove('abc').expect(400);
  });

  it('should refuse an invalid cookie', async () => {
    await list('?month=2027-01', ['access_token=abc']).expect(401);
  });

  it('should require a session', async () => {
    await create(bill, []).expect(401);
    await list('?month=2027-01', []).expect(401);
    await find(unknownId, []).expect(401);
    await update(unknownId, {}, []).expect(401);
    await remove(unknownId, []).expect(401);
  });
});
