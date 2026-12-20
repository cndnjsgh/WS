import { MigrationInterface, QueryRunner } from 'typeorm';

// 저축은행끼리 상품 코드(fin_prdt_cd)가 겹쳐서, 금융회사 코드(fin_co_no)까지 합쳐야 상품이 하나로 정해짐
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
