import 'reflect-metadata';
import { plainToInstance, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
  Max,
  Min,
  validateSync,
} from 'class-validator';

const NODE_ENVS = ['development', 'test', 'production'] as const;

export class EnvironmentVariables {
  @IsIn(NODE_ENVS)
  NODE_ENV: (typeof NODE_ENVS)[number] = 'development';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  DB_HOST: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT: number;

  @IsString()
  @IsNotEmpty()
  DB_NAME: string;

  @IsString()
  @IsNotEmpty()
  DB_USER: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD: string;

  /** Assina os tokens. Curto demais seria adivinhável. */
  @IsString()
  @MinLength(32)
  JWT_SECRET: string;

  /** Endereço do front, usado nos links enviados à pessoa. */
  @IsUrl({ require_tld: false, require_protocol: true })
  APP_URL: string = 'http://localhost:4200';

  /** Servidor SMTP. O padrão é o Mailpit do Docker. */
  @IsString()
  @IsNotEmpty()
  MAIL_HOST: string = '127.0.0.1';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  MAIL_PORT: number = 1025;

  @IsOptional()
  @IsString()
  MAIL_USER?: string;

  @IsOptional()
  @IsString()
  MAIL_PASSWORD?: string;

  @IsString()
  @IsNotEmpty()
  MAIL_FROM: string = 'Organization <nao-responda@organization.local>';
}

export function validate(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, config);
  // A mensagem cita só a regra violada, nunca o valor (pode ser um segredo).
  const messages = validateSync(env).flatMap((error) =>
    Object.values(error.constraints ?? {}),
  );

  // As suítes apagam dados: em teste, só o banco de testes é aceito.
  if (env.NODE_ENV === 'test' && !env.DB_NAME?.endsWith('_test')) {
    messages.push('DB_NAME must end with _test in test');
  }

  if (messages.length > 0) {
    throw new Error(`Invalid environment variables: ${messages.join('; ')}`);
  }

  return env;
}
