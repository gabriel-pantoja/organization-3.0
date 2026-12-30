import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBills1798212657912 implements MigrationInterface {
  name = 'CreateBills1798212657912';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`bills\` (\`id\` varchar(36) NOT NULL, \`userId\` varchar(36) NOT NULL, \`description\` varchar(100) NOT NULL, \`amountCents\` int NOT NULL, \`dueDate\` date NOT NULL, \`paidAt\` date NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX \`IDX_5ba7e20f22ec8ed564edb1cbff\` (\`userId\`, \`dueDate\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`bills\` ADD CONSTRAINT \`FK_dd941796f5112bc83a7bf499f86\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`bills\` DROP FOREIGN KEY \`FK_dd941796f5112bc83a7bf499f86\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_5ba7e20f22ec8ed564edb1cbff\` ON \`bills\``,
    );
    await queryRunner.query(`DROP TABLE \`bills\``);
  }
}
