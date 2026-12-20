import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRecommendColumns1797769489002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE savings_products
        ADD COLUMN fin_group   VARCHAR(6) NOT NULL DEFAULT '020000',
        ADD COLUMN targets     TEXT[]     NOT NULL DEFAULT '{}',
        ADD COLUMN preferences JSONB      NOT NULL DEFAULT '[]',
        ADD CONSTRAINT check_fin_group CHECK (fin_group IN ('020000', '030300'));
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE savings_products
        DROP CONSTRAINT check_fin_group,
        DROP COLUMN preferences,
        DROP COLUMN targets,
        DROP COLUMN fin_group;
    `);
  }
}
