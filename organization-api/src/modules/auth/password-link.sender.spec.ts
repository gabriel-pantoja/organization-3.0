import { MailerService } from '@nestjs-modules/mailer';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { PasswordLinkSender } from './password-link.sender.js';

const email = 'maria@example.com';
const link = 'http://localhost:4200/new-password?token=jwt-token';

describe('PasswordLinkSender', () => {
  const mailer = { sendMail: vi.fn() };
  const config = { get: vi.fn() };
  let sender: PasswordLinkSender;

  beforeEach(async () => {
    vi.resetAllMocks();
    config.get.mockReturnValue('http://localhost:4200');
    mailer.sendMail.mockResolvedValue({});
    const moduleRef = await Test.createTestingModule({
      providers: [
        PasswordLinkSender,
        { provide: MailerService, useValue: mailer },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();
    sender = moduleRef.get(PasswordLinkSender);
  });

  it('should send the template with the link, also in plain text', () => {
    sender.send(email, 'jwt-token');

    expect(mailer.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: email,
        template: 'password-link',
        context: { link },
        text: expect.stringContaining(link),
      }),
    );
  });

  it('should log a delivery failure without the token', async () => {
    const log = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {});
    mailer.sendMail.mockRejectedValue(new Error('connection refused'));

    expect(() => sender.send(email, 'jwt-token')).not.toThrow();

    await vi.waitFor(() => expect(log).toHaveBeenCalled());
    expect(JSON.stringify(log.mock.calls)).not.toContain('jwt-token');
    log.mockRestore();
  });
});
