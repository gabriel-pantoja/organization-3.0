import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { isDuplicateKey } from '../../core/database/mysql-error.js';
import { DEFAULT_CATEGORIES } from './categories.constants.js';
import { Category } from './entities/category.entity.js';
import { CategoryNameTakenError } from './errors/category-name-taken.error.js';
import { CategoryNotFoundError } from './errors/category-not-found.error.js';

/** Toda consulta filtra por `userId`: ninguém alcança a categoria de outra pessoa. */
@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
  ) {}

  /** Recebe o `manager` para valer na mesma transação que cria o usuário. */
  async createDefaults(userId: string, manager: EntityManager): Promise<void> {
    await manager.insert(
      Category,
      DEFAULT_CATEGORIES.map((name) => ({ userId, name })),
    );
  }

  /** Em ordem alfabética (o collation ignora acentos e maiúsculas). */
  async list(userId: string): Promise<Category[]> {
    return this.categories.find({ where: { userId }, order: { name: 'ASC' } });
  }

  async create(userId: string, name: string): Promise<Category> {
    return this.rejectingRepeatedName(() =>
      this.categories.save(this.categories.create({ userId, name })),
    );
  }

  async rename(userId: string, id: string, name: string): Promise<Category> {
    const category = await this.findOne(userId, id);
    await this.rejectingRepeatedName(() =>
      this.categories.update({ id, userId }, { name }),
    );
    category.name = name;
    return category;
  }

  /** As contas da categoria ficam sem categoria (`ON DELETE SET NULL`). */
  async remove(userId: string, id: string): Promise<void> {
    const { affected } = await this.categories.delete({ id, userId });
    if (!affected) {
      throw new CategoryNotFoundError();
    }
  }

  async exists(userId: string, id: string): Promise<boolean> {
    return this.categories.existsBy({ id, userId });
  }

  private async findOne(userId: string, id: string): Promise<Category> {
    const category = await this.categories.findOneBy({ id, userId });
    if (!category) {
      throw new CategoryNotFoundError();
    }
    return category;
  }

  private async rejectingRepeatedName<T>(write: () => Promise<T>): Promise<T> {
    try {
      return await write();
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new CategoryNameTakenError();
      }
      throw error;
    }
  }
}
