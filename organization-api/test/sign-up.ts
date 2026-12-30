import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { Mock } from 'vitest';

export interface NewAccount {
  firstName: string;
  lastName: string;
  email: string;
}

export const TEST_PASSWORD = 'current-password-123';

/**
 * Cadastra, define a senha e entra. Devolve os cookies da sessão. `sendLink` é
 * o dublê do `PasswordLinkSender`, de onde sai o token.
 */
export async function signUp(
  app: INestApplication<App>,
  sendLink: Mock,
  account: NewAccount,
): Promise<string[]> {
  const server = () => request(app.getHttpServer());

  await server().post('/api/auth/register').send(account).expect(201);
  const token = sendLink.mock.lastCall?.[1];
  await server()
    .put('/api/auth/password')
    .send({ token, password: TEST_PASSWORD })
    .expect(204);
  const response = await server()
    .post('/api/auth/login')
    .send({ email: account.email, password: TEST_PASSWORD })
    .expect(200);
  return response.get('Set-Cookie') ?? [];
}
