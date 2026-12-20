import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddManualSavings1797786608127 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE savings_products
        ADD COLUMN source         VARCHAR(10) NOT NULL DEFAULT 'fss',
        ADD COLUMN tax_free_until DATE,
        ADD COLUMN gov_matching   BOOLEAN     NOT NULL DEFAULT false,
        ADD COLUMN note           TEXT,
        ADD CONSTRAINT check_savings_source CHECK (source IN ('fss', 'manual'));
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE savings_products
        DROP CONSTRAINT check_savings_source,
        DROP COLUMN note,
        DROP COLUMN gov_matching,
        DROP COLUMN tax_free_until,
        DROP COLUMN source;
    `);
  }
}
