import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { UUID_LENGTH } from '../../../core/database/database.constants.js';
import { RefreshToken } from '../../auth/entities/refresh-token.entity.js';
import { USER_FIELD_LENGTH } from '../users.constants.js';
import { Bill } from '../../bills/entities/bill.entity.js';
import { Category } from '../../categories/entities/category.entity.js';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: USER_FIELD_LENGTH.name })
  firstName: string;

  @Column({ type: 'varchar', length: USER_FIELD_LENGTH.name })
  lastName: string;

  @Column({ type: 'varchar', length: USER_FIELD_LENGTH.email, unique: true })
  email: string;

  /** Nulo até a pessoa definir a senha pelo link. */
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  passwordHash: string | null;

  /** `jti` do único link de senha que ainda vale; nulo depois de usado. */
  @Column({
    type: 'varchar',
    length: UUID_LENGTH,
    nullable: true,
    select: false,
  })
  passwordTokenId: string | null;

  @OneToMany(() => Bill, (bill) => bill.user)
  bills?: Relation<Bill[]>;

  @OneToMany(() => Category, (category) => category.user)
  categories?: Relation<Category[]>;

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens?: Relation<RefreshToken[]>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
