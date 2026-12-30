import { Test, TestingModule } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AppConfigModule } from '../core/config/app-config.module.js';
import { DatabaseModule } from './database.module.js';

describe('DatabaseModule', () => {
  let moduleRef: TestingModule;
  let dataSource: DataSource;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppConfigModule, DatabaseModule],
    }).compile();
    dataSource = moduleRef.get<DataSource>(getDataSourceToken());
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('should connect to the test database', async () => {
    const [row] = await dataSource.query('SELECT DATABASE() AS name');

    expect(row.name).toBe('organization_test');
  });

  it('should return DATE columns as strings', async () => {
    const [row] = await dataSource.query(
      "SELECT CAST('2027-01-31' AS DATE) AS due",
    );

    expect(row.due).toBe('2027-01-31');
  });

  it('should never synchronize the schema', () => {
    expect(dataSource.options.synchronize).toBe(false);
  });
});
