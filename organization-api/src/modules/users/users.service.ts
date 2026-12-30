import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { isDuplicateKey } from '../../core/database/mysql-error.js';
import { runInTransaction } from '../../core/database/run-in-transaction.js';
import { InvalidSessionError } from '../../core/errors/invalid-session.error.js';
import { EmailAlreadyRegisteredError } from './errors/email-already-registered.error.js';
import { User } from './entities/user.entity.js';
import { CategoriesService } from '../categories/categories.service.js';

export type NewUser = Pick<User, 'firstName' | 'lastName' | 'email'>;
export type Profile = Pick<User, 'firstName' | 'lastName'>;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly categories: CategoriesService,
  ) {}

  /** O usuário já nasce com as categorias iniciais, ou não nasce. */
  async create({ firstName, lastName, email }: NewUser): Promise<User> {
    try {
      return await runInTransaction(this.users.manager, async (manager) => {
        const user = await manager.save(
          manager.create(User, { firstName, lastName, email }),
        );
        await this.categories.createDefaults(user.id, manager);
        return user;
      });
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new EmailAlreadyRegisteredError();
      }
      throw error;
    }
  }

  async findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email });
  }

  /** Traz também o hash da senha, para conferir o login. */
  async findForLogin(email: string): Promise<User | null> {
    return this.users.findOne({
      where: { email },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        passwordHash: true,
      },
    });
  }

  /** Altera só nome e sobrenome. */
  async updateProfile(
    id: string,
    { firstName, lastName }: Profile,
  ): Promise<User> {
    await this.users.update({ id }, { firstName, lastName });
    const user = await this.findById(id);
    if (!user) {
      throw new InvalidSessionError();
    }
    return user;
  }

  async findPasswordHash(id: string): Promise<string | null> {
    const user = await this.users.findOne({
      where: { id },
      select: { id: true, passwordHash: true },
    });
    return user?.passwordHash ?? null;
  }

  /** Troca a senha e invalida um link de senha que ainda estivesse valendo. */
  async updatePassword(
    id: string,
    passwordHash: string,
    manager: EntityManager = this.users.manager,
  ): Promise<void> {
    await manager.update(User, { id }, { passwordHash, passwordTokenId: null });
  }

  /** Passa a valer só o link com este `jti`; os anteriores deixam de funcionar. */
  async setPasswordTokenId(userId: string, tokenId: string): Promise<void> {
    await this.users.update({ id: userId }, { passwordTokenId: tokenId });
  }

  /**
   * Grava a senha se o link ainda vale e o invalida na mesma instrução, para
   * que chamadas simultâneas não usem o link duas vezes.
   */
  async setPassword(
    userId: string,
    tokenId: string,
    passwordHash: string,
    manager: EntityManager = this.users.manager,
  ): Promise<boolean> {
    const result = await manager.update(
      User,
      { id: userId, passwordTokenId: tokenId },
      { passwordHash, passwordTokenId: null },
    );
    return result.affected === 1;
  }
}
