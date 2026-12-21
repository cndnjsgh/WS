import { MigrationInterface, QueryRunner } from 'typeorm';

const MEMBER =
  '현역병, 상근예비역, 의무경찰·의무소방, 사회복무요원, 대체복무요원 (복무 중 1인 최대 2개 은행, 은행별 1계좌)';
const NOTE =
  '금감원 공시에 없는 상품이라 WS가 직접 등록했어요 (2026년 12월 기준). 정부 매칭지원금(원금의 100%)은 만기에 따로 받아요. 비과세는 2026년 12월 31일 가입분까지예요.';

type Seed = {
  code: string;
  bank: string;
  name: string;
  way: string;
  pref: string;
  preferences: { name: string; rate: number }[];
  options: [number, number, number][];
};

const SEEDS: Seed[] = [
  {
    code: 'MIL-KB',
    bank: '국민은행',
    name: 'KB장병내일준비적금',
    way: '영업점,스마트폰',
    pref: '2026.3.13 기준 우대이율 최고 연 4.5%p (주택청약종합저축 계좌 보유 1.0%p, KB국민카드 결제대금 출금 실적 0.5%p 등). 15~24개월 기준 연 5.0~10.5%. 세부 조건은 KB국민은행에서 확인하세요.',
    preferences: [
      { name: '주택청약종합저축 보유', rate: 1.0 },
      { name: 'KB국민카드 결제 실적', rate: 0.5 },
    ],
    options: [
      [6, 4.0, 4.0],
      [12, 4.5, 4.5],
      [18, 5.0, 10.5],
      [24, 5.0, 10.5],
    ],
  },
  {
    code: 'MIL-COMMON',
    bank: '취급은행 14곳',
    name: '장병내일준비적금 (기본금리 공통)',
    way: '신한·하나·우리·기업·농협·iM·부산·경남·광주·전북·제주·수협·우체국 등',
    pref: '우대금리는 은행마다 달라요. 은행연합회 소비자포털에서 은행별 금리를 비교한 뒤 가입하세요.',
    preferences: [],
    options: [
      [6, 4.0, 4.0],
      [12, 4.5, 4.5],
      [18, 5.0, 5.0],
      [24, 5.0, 5.0],
    ],
  },
];

export class SeedMilitarySavings1797786611452 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const s of SEEDS) {
      const [{ id }]: { id: number }[] = await queryRunner.query(
        `INSERT INTO savings_products
           (fin_co_no, fin_product_code, bank_name, fin_product_name, signup_way, signup_eligibility,
            signup_member, preferential_condition, max_limit, start_day, end_day, is_active,
            fin_group, targets, preferences, source, tax_free_until, gov_matching, note)
         VALUES ('MANUAL', $1, $2, $3, $4, 3, $5, $6, 300000, '2026-01-01', NULL, true,
                 '020000', '{군인}', $7, 'manual', '2026-12-31', true, $8)
         RETURNING id`,
        [
          s.code,
          s.bank,
          s.name,
          s.way,
          MEMBER,
          s.pref,
          JSON.stringify(s.preferences),
          NOTE,
        ],
      );
      for (const [term, base, max] of s.options) {
        await queryRunner.query(
          `INSERT INTO savings_options (product_id, save_term, rsrv_type, intr_rate_type, base_rate, max_rate)
           VALUES ($1, $2, 'F', 'S', $3, $4)`,
          [id, term, base, max],
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const codes = SEEDS.map((s) => s.code);
    await queryRunner.query(
      `DELETE FROM bookmarks WHERE product_id IN
         (SELECT id FROM savings_products WHERE fin_co_no = 'MANUAL' AND fin_product_code = ANY($1))`,
      [codes],
    );
    await queryRunner.query(
      `DELETE FROM savings_options WHERE product_id IN
         (SELECT id FROM savings_products WHERE fin_co_no = 'MANUAL' AND fin_product_code = ANY($1))`,
      [codes],
    );
    await queryRunner.query(
      `DELETE FROM savings_products WHERE fin_co_no = 'MANUAL' AND fin_product_code = ANY($1)`,
      [codes],
    );
  }
}
