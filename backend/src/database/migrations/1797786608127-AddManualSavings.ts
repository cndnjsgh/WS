import { MigrationInterface, QueryRunner } from 'typeorm';

// 금감원 공시에 없는 상품(군적금 등)을 직접 등록하기 위한 칼럼
//  - source: 'fss' 공시 동기화 / 'manual' 직접 등록 (동기화는 'fss'만 갱신·판매 종료)
//  - tax_free_until: 이 날짜까지 가입하면 비과세 (지나면 자동으로 일반 과세로 계산)
//  - gov_matching: 정부 매칭지원금이 따로 있는지
//  - note: 카드에 보여줄 안내 문구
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
