import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBillPayment1798656252773 implements MigrationInterface {
  name = 'AddBillPayment1798656252773';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`bills\` ADD \`paidTime\` time NULL`);
    await queryRunner.query(
      `ALTER TABLE \`bills\` ADD \`paymentMethod\` varchar(20) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`bills\` ADD \`bank\` varchar(20) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`bills\` DROP COLUMN \`bank\``);
    await queryRunner.query(
      `ALTER TABLE \`bills\` DROP COLUMN \`paymentMethod\``,
    );
    await queryRunner.query(`ALTER TABLE \`bills\` DROP COLUMN \`paidTime\``);
  }
}
