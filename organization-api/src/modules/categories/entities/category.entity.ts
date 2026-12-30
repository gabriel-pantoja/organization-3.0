import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { UUID_LENGTH } from '../../../core/database/database.constants.js';
import { CATEGORY_NAME_LENGTH } from '../categories.constants.js';
import { Bill } from '../../bills/entities/bill.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('categories')
@Index(['userId', 'name'], { unique: true })
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: UUID_LENGTH })
  userId: string;

  @ManyToOne(() => User, (user) => user.categories, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user?: Relation<User>;

  @Column({ type: 'varchar', length: CATEGORY_NAME_LENGTH })
  name: string;

  @OneToMany(() => Bill, (bill) => bill.category)
  bills?: Relation<Bill[]>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
