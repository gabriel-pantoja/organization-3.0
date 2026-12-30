import { validate } from './env.validation.js';

const validEnv = {
  DB_HOST: '127.0.0.1',
  DB_PORT: '3307',
  DB_NAME: 'organization',
  DB_USER: 'organization',
  DB_PASSWORD: 'secret-password',
  JWT_SECRET: 'secret-'.repeat(6),
};

describe('validate', () => {
  it('should convert numbers and apply defaults', () => {
    const env = validate(validEnv);

    expect(env.DB_PORT).toBe(3307);
    expect(env.PORT).toBe(3000);
    expect(env.NODE_ENV).toBe('development');
  });

  it.each(Object.keys(validEnv))('should require %s', (name) => {
    expect(() => validate({ ...validEnv, [name]: undefined })).toThrow(name);
  });

  it.each(['abc', '0', '70000'])('should reject the port %s', (port) => {
    expect(() => validate({ ...validEnv, DB_PORT: port })).toThrow('DB_PORT');
  });

  it('should reject the development database in test', () => {
    expect(() => validate({ ...validEnv, NODE_ENV: 'test' })).toThrow('_test');
  });

  it('should reject a short JWT secret', () => {
    expect(() => validate({ ...validEnv, JWT_SECRET: 'short' })).toThrow(
      'JWT_SECRET',
    );
  });

  it('should not print values in the error', () => {
    const act = () => validate({ ...validEnv, DB_PORT: 'secret-port' });

    expect(act).toThrow('DB_PORT');
    expect(act).not.toThrow(/secret/);
  });
});
