import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { UUID_LENGTH } from '../../../core/database/database.constants.js';
import {
  type Bank,
  BILL_DESCRIPTION_LENGTH,
  PAYMENT_CODE_LENGTH,
  type PaymentMethod,
} from '../bills.constants.js';
import { Category } from '../../categories/entities/category.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('bills')
@Index(['userId', 'dueDate'])
export class Bill {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: UUID_LENGTH })
  userId: string;

  @ManyToOne(() => User, (user) => user.bills, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user?: Relation<User>;

  @Column({ type: 'varchar', length: BILL_DESCRIPTION_LENGTH })
  description: string;

  @Column({ type: 'int' })
  amountCents: number;

  /** `AAAA-MM-DD` */
  @Column({ type: 'date' })
  dueDate: string;

  /** `AAAA-MM-DD`, ou nulo enquanto não foi paga. */
  @Column({ type: 'date', nullable: true })
  paidAt: string | null;

  /** `HH:mm:ss` em São Paulo. Os três abaixo são nulos sem pagamento. */
  @Column({ type: 'time', nullable: true })
  paidTime: string | null;

  @Column({ type: 'varchar', length: PAYMENT_CODE_LENGTH, nullable: true })
  paymentMethod: PaymentMethod | null;

  @Column({ type: 'varchar', length: PAYMENT_CODE_LENGTH, nullable: true })
  bank: Bank | null;

  /** Nulo quando a conta não tem categoria. */
  @Column({ type: 'varchar', length: UUID_LENGTH, nullable: true })
  categoryId: string | null;

  @ManyToOne(() => Category, (category) => category.bills, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'categoryId' })
  category?: Relation<Category>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
