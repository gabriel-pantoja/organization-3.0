import argon2 from 'argon2';
import type { DataSource } from 'typeorm';
import { Category } from '../../modules/categories/entities/category.entity.js';
import { DEFAULT_CATEGORIES } from '../../modules/categories/categories.constants.js';
import { User } from '../../modules/users/entities/user.entity.js';

/** Senha das contas fictícias. Só vale para o banco de desenvolvimento. */
export const SEED_PASSWORD = 'senha-teste-123';

export const SEED_USERS = [
  { firstName: 'Ana', lastName: 'Souza', email: 'ana.souza@example.com' },
  { firstName: 'Bruno', lastName: 'Lima', email: 'bruno.lima@example.com' },
  { firstName: 'Carla', lastName: 'Mendes', email: 'carla.mendes@example.com' },
  { firstName: 'Diego', lastName: 'Rocha', email: 'diego.rocha@example.com' },
  // Sem senha: representa quem se cadastrou e ainda não usou o link.
  {
    firstName: 'Elisa',
    lastName: 'Martins',
    email: 'elisa.martins@example.com',
    withoutPassword: true,
  },
  // Conta pessoal do desenvolvedor, com senha própria.
  {
    firstName: 'Gabriel',
    lastName: 'Pantoja',
    email: 'gp_alves@outlook.com',
    password: '1234',
  },
];

/**
 * Cria as contas que ainda não existem, sem alterar as que já existem.
 * Devolve quantas foram criadas.
 */
export async function seedUsers(dataSource: DataSource): Promise<number> {
  const users = dataSource.getRepository(User);
  let created = 0;

  for (const { withoutPassword, password, ...user } of SEED_USERS) {
    if (await users.existsBy({ email: user.email })) continue;

    const passwordHash = withoutPassword
      ? null
      : await argon2.hash(password ?? SEED_PASSWORD);
    await dataSource.transaction(async (manager) => {
      const { id } = await manager.save(
        manager.create(User, { ...user, passwordHash }),
      );
      await manager.insert(
        Category,
        DEFAULT_CATEGORIES.map((name) => ({ userId: id, name })),
      );
    });
    created++;
  }

  return created;
}
