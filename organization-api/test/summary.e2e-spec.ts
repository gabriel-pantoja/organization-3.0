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

describe('Summary (e2e)', () => {
  let app: INestApplication<App>;
  let throttler: ThrottlerStorageService;
  let cookies: string[];
  const links = { send: vi.fn() };

  const server = () => request(app.getHttpServer());
  const summary = (session = cookies) =>
    server().get('/api/summary').set('Cookie', session);
  const create = async (dueDate: string, amountCents: number) => {
    const { body } = await server()
      .post('/api/bills')
      .set('Cookie', cookies)
      .send({ description: 'Aluguel', amountCents, dueDate })
      .expect(201);
    return body;
  };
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
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-15T15:00:00Z'));
    throttler.onApplicationShutdown();
    await resetTestDatabase();
    cookies = await signUpAs('maria@example.com');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should require a session', async () => {
    await server().get('/api/summary').expect(401);
  });

  it('should answer zeros and empty lists without bills', async () => {
    const { body } = await summary().expect(200);

    expect(body).toMatchObject({
      month: '2027-01',
      totalCents: 0,
      totals: { paid: 0, pending: 0, overdue: 0 },
      overdue: [],
      overdueCount: 0,
      upcoming: [],
    });
    expect(body.history).toHaveLength(6);
  });

  it('should summarize the bills of the user', async () => {
    const overdue = await create('2027-01-05', 150000);
    const upcoming = await create('2027-02-08', 32000);
    const paid = await create('2027-01-10', 65000);
    await server()
      .patch(`/api/bills/${paid.id}`)
      .set('Cookie', cookies)
      .send({
        payment: {
          date: '2027-01-10',
          time: '14:30',
          method: 'pix',
          bank: 'nubank',
        },
      })
      .expect(200);

    const { body } = await summary().expect(200);

    expect(body.totalCents).toBe(215000);
    expect(body.totals).toEqual({ paid: 65000, pending: 0, overdue: 150000 });
    expect(body.history.at(-1)).toEqual({ month: '2027-01', cents: 215000 });
    expect(body.overdue).toEqual([overdue]);
    expect(body.overdueCount).toBe(1);
    expect(body.upcoming).toEqual([upcoming]);
  });

  it('should not include another user bills', async () => {
    await create('2027-01-05', 150000);
    const other = await signUpAs('joao@example.com');

    const { body } = await summary(other).expect(200);

    expect(body.totalCents).toBe(0);
    expect(body.overdue).toEqual([]);
  });
});
