import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  And,
  Between,
  type FindOptionsWhere,
  IsNull,
  LessThan,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import { daysOf } from '../../core/dates/months.js';
import { today } from '../../core/dates/today.js';
import {
  type PageRequest,
  pageWindow,
} from '../../core/pagination/pagination.js';
import { CategoriesService } from '../categories/categories.service.js';
import { UnknownCategoryError } from './errors/unknown-category.error.js';
import { BillNotFoundError } from './errors/bill-not-found.error.js';
import { FuturePaymentError } from './errors/future-payment.error.js';
import type { Bank, PaymentMethod } from './bills.constants.js';
import type { BillStatus } from './bill-status.js';
import { Bill } from './entities/bill.entity.js';

export type NewBill = Pick<Bill, 'description' | 'amountCents' | 'dueDate'> & {
  categoryId?: string | null;
};
export type Payment = {
  date: string;
  time: string;
  method: PaymentMethod;
  bank: Bank;
};
/** `payment` marca como paga; `null` desmarca. */
export type BillChanges = Partial<NewBill> & { payment?: Payment | null };
export type BillFilter = { status?: BillStatus; categoryId?: string };

/** As colunas de um pagamento, ou todas vazias quando não há. */
const paymentColumns = (payment: Payment | null) => ({
  paidAt: payment?.date ?? null,
  paidTime: payment?.time ?? null,
  paymentMethod: payment?.method ?? null,
  bank: payment?.bank ?? null,
});

/** Toda consulta filtra por `userId`: ninguém alcança a conta de outra pessoa. */
@Injectable()
export class BillsService {
  constructor(
    @InjectRepository(Bill) private readonly bills: Repository<Bill>,
    private readonly categories: CategoriesService,
  ) {}

  async create(
    userId: string,
    { description, amountCents, dueDate, categoryId = null }: NewBill,
  ): Promise<Bill> {
    await this.checkCategory(userId, categoryId);
    const { id } = await this.bills.save(
      this.bills.create({
        userId,
        description,
        amountCents,
        dueDate,
        categoryId,
        ...paymentColumns(null),
      }),
    );
    return this.findOne(userId, id);
  }

  /**
   * Uma página das contas do mês e o total: atrasadas, pendentes e depois as
   * pagas, cada grupo por vencimento.
   */
  async list(
    userId: string,
    month: string,
    page: PageRequest,
    { status, categoryId }: BillFilter = {},
  ): Promise<[Bill[], number]> {
    const { skip, take } = pageWindow(page);
    return (
      this.bills
        .createQueryBuilder('bill')
        .where({
          userId,
          ...this.filterOf(month, status),
          ...(categoryId && { categoryId }),
        })
        // Atrasada vence antes de pendente: basta separar as pagas.
        .addSelect('bill.paidAt IS NOT NULL', 'is_paid')
        .orderBy('is_paid', 'ASC')
        .addOrderBy('bill.dueDate', 'ASC')
        .addOrderBy('bill.createdAt', 'ASC')
        // Desempate: sem ele uma conta poderia repetir ou sumir entre páginas.
        .addOrderBy('bill.id', 'ASC')
        .skip(skip)
        .take(take)
        .getManyAndCount()
    );
  }

  /** Contas com vencimento de `from` a `to` (`AAAA-MM-DD`), inclusive. */
  async listDueBetween(
    userId: string,
    from: string,
    to: string,
  ): Promise<Bill[]> {
    return this.bills.find({
      where: { userId, dueDate: Between(from, to) },
      order: { dueDate: 'ASC', createdAt: 'ASC' },
    });
  }

  async findOne(userId: string, id: string): Promise<Bill> {
    const bill = await this.bills.findOneBy({ id, userId });
    if (!bill) {
      throw new BillNotFoundError();
    }
    return bill;
  }

  async update(
    userId: string,
    id: string,
    changes: BillChanges,
  ): Promise<Bill> {
    const bill = await this.findOne(userId, id);
    const { description, amountCents, dueDate, categoryId, payment } = changes;

    // Só os campos enviados mudam.
    const values: Partial<Bill> = {};
    if (description !== undefined) values.description = description;
    if (amountCents !== undefined) values.amountCents = amountCents;
    if (dueDate !== undefined) values.dueDate = dueDate;
    if (categoryId !== undefined) {
      await this.checkCategory(userId, categoryId);
      values.categoryId = categoryId;
    }
    if (payment !== undefined) {
      if (payment && payment.date > today()) {
        throw new FuturePaymentError();
      }
      Object.assign(values, paymentColumns(payment));
    }

    if (Object.keys(values).length === 0) return bill;

    await this.bills.update({ id, userId }, values);
    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string): Promise<void> {
    const { affected } = await this.bills.delete({ id, userId });
    if (!affected) {
      throw new BillNotFoundError();
    }
  }

  /** A categoria de uma conta tem de ser de quem é dono dela. */
  private async checkCategory(
    userId: string,
    categoryId: string | null,
  ): Promise<void> {
    if (categoryId && !(await this.categories.exists(userId, categoryId))) {
      throw new UnknownCategoryError();
    }
  }

  private filterOf(month: string, status?: BillStatus): FindOptionsWhere<Bill> {
    const inMonth = Between(...daysOf(month));
    switch (status) {
      case 'paid':
        return { dueDate: inMonth, paidAt: Not(IsNull()) };
      case 'pending':
        return {
          dueDate: And(inMonth, MoreThanOrEqual(today())),
          paidAt: IsNull(),
        };
      case 'overdue':
        return { dueDate: And(inMonth, LessThan(today())), paidAt: IsNull() };
      default:
        return { dueDate: inMonth };
    }
  }
}
