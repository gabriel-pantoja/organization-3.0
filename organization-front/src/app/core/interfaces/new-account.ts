import type { Profile } from './profile';

/** Dados da tela Criar conta; a senha é definida depois, pelo link. */
export interface NewAccount extends Profile {
  email: string;
}
