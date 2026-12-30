import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { UUID_LENGTH } from '../../../core/database/database.constants.js';
import { User } from '../../users/entities/user.entity.js';

/** Um refresh token emitido. O token em si não é gravado, só o `jti` (`id`). */
@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryColumn({ type: 'varchar', length: UUID_LENGTH })
  id: string;

  @Column({ type: 'varchar', length: UUID_LENGTH })
  userId: string;

  @ManyToOne(() => User, (user) => user.refreshTokens, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user?: Relation<User>;

  /** Comum a todos os tokens de um mesmo login. */
  @Index()
  @Column({ type: 'varchar', length: UUID_LENGTH })
  familyId: string;

  @Column({ type: 'datetime' })
  expiresAt: Date;

  /** Quando foi trocado por outro. */
  @Column({ type: 'datetime', precision: 3, nullable: true })
  rotatedAt: Date | null;

  @Column({ type: 'varchar', length: UUID_LENGTH, nullable: true })
  replacedById: string | null;

  @Column({ type: 'datetime', precision: 3, nullable: true })
  revokedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
