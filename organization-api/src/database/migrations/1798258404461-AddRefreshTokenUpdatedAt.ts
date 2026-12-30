import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRefreshTokenUpdatedAt1798258404461 implements MigrationInterface {
  name = 'AddRefreshTokenUpdatedAt1798258404461';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP COLUMN \`updatedAt\``,
    );
  }
}
