import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCategories1798257383082 implements MigrationInterface {
  name = 'CreateCategories1798257383082';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`categories\` (\`id\` varchar(36) NOT NULL, \`userId\` varchar(36) NOT NULL, \`name\` varchar(40) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_c9e95d6cdc8663c1a22269cb54\` (\`userId\`, \`name\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`bills\` ADD \`categoryId\` varchar(36) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`categories\` ADD CONSTRAINT \`FK_13e8b2a21988bec6fdcbb1fa741\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`bills\` ADD CONSTRAINT \`FK_467bc46addf91881ec707f84601\` FOREIGN KEY (\`categoryId\`) REFERENCES \`categories\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    // Quem já tinha conta também recebe o conjunto inicial. A lista fica
    // escrita aqui porque uma migration não muda com o código.
    await queryRunner.query(`INSERT INTO \`categories\` (\`id\`, \`userId\`, \`name\`)
            SELECT UUID(), \`users\`.\`id\`, \`defaults\`.\`name\` FROM \`users\` CROSS JOIN (
                SELECT 'Moradia' AS \`name\` UNION ALL SELECT 'Alimentação' UNION ALL SELECT 'Transporte'
                UNION ALL SELECT 'Saúde' UNION ALL SELECT 'Lazer' UNION ALL SELECT 'Outros'
            ) AS \`defaults\``);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`bills\` DROP FOREIGN KEY \`FK_467bc46addf91881ec707f84601\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`categories\` DROP FOREIGN KEY \`FK_13e8b2a21988bec6fdcbb1fa741\``,
    );
    await queryRunner.query(`ALTER TABLE \`bills\` DROP COLUMN \`categoryId\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_c9e95d6cdc8663c1a22269cb54\` ON \`categories\``,
    );
    await queryRunner.query(`DROP TABLE \`categories\``);
  }
}
