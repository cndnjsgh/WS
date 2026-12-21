import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPostViewCount1797774229440 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE user_posts ADD COLUMN view_count INT NOT NULL DEFAULT 0;`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE user_posts DROP COLUMN view_count;`);
  }
}
