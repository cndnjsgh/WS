import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFinCoNo1797770968543 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE savings_products ADD COLUMN fin_co_no VARCHAR(20) NOT NULL DEFAULT '';
      ALTER TABLE savings_products ALTER COLUMN fin_co_no DROP DEFAULT;
      ALTER TABLE savings_products DROP CONSTRAINT uq_savings_products_code;
      ALTER TABLE savings_products
        ADD CONSTRAINT uq_savings_products_co_code UNIQUE (fin_co_no, fin_product_code);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE savings_products DROP CONSTRAINT uq_savings_products_co_code;
      ALTER TABLE savings_products ADD CONSTRAINT uq_savings_products_code UNIQUE (fin_product_code);
      ALTER TABLE savings_products DROP COLUMN fin_co_no;
    `);
  }
}
