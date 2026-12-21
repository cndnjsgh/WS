import { MigrationInterface, QueryRunner } from 'typeorm';

type Pref = { name: string; rate: number };
type Seed = {
  code: string;
  bank: string;
  name: string;
  way: string;
  pref: string;
  preferences: Pref[];
  options: [number, number, number][];
  basis: string;
};

const MEMBER =
  '현역병, 상근예비역, 의무경찰·의무소방, 사회복무요원, 대체복무요원 (복무 중 1인 최대 2개 은행, 은행별 1계좌)';

const note = (basis: string) =>
  `금감원 공시에 없는 상품이라 WS가 직접 등록했어요 (${basis}). 정부 매칭지원금(원금의 100%)은 만기에 따로 받아요. 비과세는 2026년 12월 31일 가입분까지예요.`;

const BANKS: Seed[] = [
  {
    code: 'MIL-KB',
    bank: '국민은행',
    name: 'KB장병내일준비적금',
    way: '영업점,스마트폰',
    pref: '급여이체 실적(매월 10만원 이상) 1.0%p, KB 주택청약종합저축 보유 1.0%p, 기초생활수급자 3.0%p, 밀리터리클럽 이벤트 0.5%p. 우대금리는 만기해지 계좌에만 적용돼요.',
    preferences: [
      { name: '급여이체 실적', rate: 1.0 },
      { name: '주택청약종합저축 보유', rate: 1.0 },
      { name: '기초생활수급자', rate: 3.0 },
      { name: '밀리터리클럽 이벤트', rate: 0.5 },
    ],
    options: [
      [6, 4.0, 9.5],
      [12, 4.6, 10.1],
      [18, 5.0, 10.5],
      [24, 5.0, 10.5],
    ],
    basis: 'KB국민은행 공식 안내 2026.9.11 기준',
  },
  {
    code: 'MIL-HANA',
    bank: '하나은행',
    name: '하나 장병내일준비적금',
    way: '영업점,스마트폰',
    pref: '군급여이체(12회 이상) 1.3%p, 하나은행 주택청약종합저축 보유 0.5%p, 기초생활수급자 3.0%p, 군인공제회 병회원 0.2%p, 하나카드 결제(3회 이상) 0.2%p. 우대금리는 만기해지 시에만 적용돼요.',
    preferences: [
      { name: '군급여이체', rate: 1.3 },
      { name: '주택청약종합저축 보유', rate: 0.5 },
      { name: '기초생활수급자', rate: 3.0 },
      { name: '군인공제회 병회원', rate: 0.2 },
      { name: '하나카드 결제', rate: 0.2 },
    ],
    options: [
      [6, 3.5, 8.7],
      [12, 4.6, 9.8],
      [18, 5.0, 10.2],
      [24, 5.0, 10.2],
    ],
    basis: '하나은행 상품설명서 2026.4.7 기준',
  },
  {
    code: 'MIL-SHINHAN',
    bank: '신한은행',
    name: '신한 장병내일준비적금',
    way: '영업점,스마트폰',
    pref: '신한은행 주택청약종합저축 유지 1.0%p, 소득이체(건별 50만원 이상) 1.0%p, 기초생활수급자 3.0%p. 계약기간 6개월 미만이거나 중도해지하면 우대금리가 없어요.',
    preferences: [
      { name: '주택청약종합저축 유지', rate: 1.0 },
      { name: '소득이체', rate: 1.0 },
      { name: '기초생활수급자', rate: 3.0 },
    ],
    options: [
      [6, 4.0, 9.0],
      [12, 4.5, 9.5],
      [18, 5.0, 10.0],
      [24, 5.0, 10.0],
    ],
    basis: '신한은행 상품설명서 2026.1.5 기준',
  },
  {
    code: 'MIL-WOORI',
    bank: '우리은행',
    name: '우리은행 장병내일준비적금',
    way: '영업점,스마트폰',
    pref: '우리은행 계좌 자동이체 적립 0.4%p, 우리카드 결제실적 0.2%p, 우리은행 주택청약종합저축 보유 0.2%p, 마케팅(전화·SMS) 동의 유지 0.2%p. 우대금리는 만기해지 시에만 적용돼요.',
    preferences: [
      { name: '자동이체 적립', rate: 0.4 },
      { name: '우리카드 결제실적', rate: 0.2 },
      { name: '주택청약종합저축 보유', rate: 0.2 },
      { name: '마케팅 동의', rate: 0.2 },
    ],
    options: [
      [6, 4.0, 5.0],
      [12, 4.3, 5.3],
      [18, 5.0, 6.0],
      [24, 5.0, 6.0],
    ],
    basis: '우리은행 상품설명서 2025.4.29 기준',
  },
];

const OTHERS = {
  code: 'MIL-COMMON',
  bank: '그 밖의 취급은행 10곳',
  name: '장병내일준비적금 (그 밖의 취급은행)',
  way: '기업·농협·iM·부산·경남·광주·전북·제주·수협·우체국',
  pref: '은행마다 기본금리와 우대금리가 달라요. 15개월 이상 기본금리 연 5.0%만 확인된 공통 조건이에요. 은행연합회 소비자포털에서 은행별 금리를 비교한 뒤 가입하세요.',
  basis: '병무청 안내 및 은행 4곳 상품설명서 기준, 15개월 이상 기본금리만 반영',
};

const OLD_KB_OPTIONS: [number, number, number][] = [
  [6, 4.0, 4.0],
  [12, 4.5, 4.5],
  [18, 5.0, 10.5],
  [24, 5.0, 10.5],
];
const OLD_COMMON_OPTIONS: [number, number, number][] = [
  [6, 4.0, 4.0],
  [12, 4.5, 4.5],
  [18, 5.0, 5.0],
  [24, 5.0, 5.0],
];

async function productId(q: QueryRunner, code: string): Promise<number | null> {
  const rows: { id: number }[] = await q.query(
    `SELECT id FROM savings_products WHERE fin_co_no = 'MANUAL' AND fin_product_code = $1`,
    [code],
  );
  return rows[0]?.id ?? null;
}

async function replaceOptions(
  q: QueryRunner,
  id: number,
  options: [number, number, number][],
) {
  await q.query(`DELETE FROM savings_options WHERE product_id = $1`, [id]);
  for (const [term, base, max] of options) {
    await q.query(
      `INSERT INTO savings_options (product_id, save_term, rsrv_type, intr_rate_type, base_rate, max_rate)
       VALUES ($1, $2, 'F', 'S', $3, $4)`,
      [id, term, base, max],
    );
  }
}

export class UpdateMilitarySavings1797843664656 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const s of BANKS) {
      let id = await productId(queryRunner, s.code);
      if (id === null) {
        const [row]: { id: number }[] = await queryRunner.query(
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
            note(s.basis),
          ],
        );
        id = row.id;
      } else {
        await queryRunner.query(
          `UPDATE savings_products
           SET bank_name = $2, fin_product_name = $3, signup_way = $4, preferential_condition = $5,
               preferences = $6, note = $7
           WHERE id = $1`,
          [
            id,
            s.bank,
            s.name,
            s.way,
            s.pref,
            JSON.stringify(s.preferences),
            note(s.basis),
          ],
        );
      }
      await replaceOptions(queryRunner, id, s.options);
    }

    const commonId = await productId(queryRunner, OTHERS.code);
    if (commonId !== null) {
      await queryRunner.query(
        `UPDATE savings_products
         SET bank_name = $2, fin_product_name = $3, signup_way = $4, preferential_condition = $5,
             preferences = '[]', note = $6
         WHERE id = $1`,
        [
          commonId,
          OTHERS.bank,
          OTHERS.name,
          OTHERS.way,
          OTHERS.pref,
          note(OTHERS.basis),
        ],
      );
      await replaceOptions(queryRunner, commonId, [
        [18, 5.0, 5.0],
        [24, 5.0, 5.0],
      ]);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const added = ['MIL-HANA', 'MIL-SHINHAN', 'MIL-WOORI'];
    await queryRunner.query(
      `DELETE FROM bookmarks WHERE product_id IN
         (SELECT id FROM savings_products WHERE fin_co_no = 'MANUAL' AND fin_product_code = ANY($1))`,
      [added],
    );
    await queryRunner.query(
      `DELETE FROM savings_options WHERE product_id IN
         (SELECT id FROM savings_products WHERE fin_co_no = 'MANUAL' AND fin_product_code = ANY($1))`,
      [added],
    );
    await queryRunner.query(
      `DELETE FROM savings_products WHERE fin_co_no = 'MANUAL' AND fin_product_code = ANY($1)`,
      [added],
    );

    const oldNote =
      '금감원 공시에 없는 상품이라 WS가 직접 등록했어요 (2026년 12월 기준). 정부 매칭지원금(원금의 100%)은 만기에 따로 받아요. 비과세는 2026년 12월 31일 가입분까지예요.';
    const kbId = await productId(queryRunner, 'MIL-KB');
    if (kbId !== null) {
      await queryRunner.query(
        `UPDATE savings_products SET fin_product_name = 'KB장병내일준비적금', preferential_condition = $2,
           preferences = $3, note = $4 WHERE id = $1`,
        [
          kbId,
          '2026.3.13 기준 우대이율 최고 연 4.5%p (주택청약종합저축 계좌 보유 1.0%p, KB국민카드 결제대금 출금 실적 0.5%p 등). 15~24개월 기준 연 5.0~10.5%. 세부 조건은 KB국민은행에서 확인하세요.',
          JSON.stringify([
            { name: '주택청약종합저축 보유', rate: 1.0 },
            { name: 'KB국민카드 결제 실적', rate: 0.5 },
          ]),
          oldNote,
        ],
      );
      await replaceOptions(queryRunner, kbId, OLD_KB_OPTIONS);
    }
    const commonId = await productId(queryRunner, OTHERS.code);
    if (commonId !== null) {
      await queryRunner.query(
        `UPDATE savings_products SET bank_name = '취급은행 14곳', fin_product_name = '장병내일준비적금 (기본금리 공통)',
           signup_way = '신한·하나·우리·기업·농협·iM·부산·경남·광주·전북·제주·수협·우체국 등',
           preferential_condition = '우대금리는 은행마다 달라요. 은행연합회 소비자포털에서 은행별 금리를 비교한 뒤 가입하세요.',
           note = $2 WHERE id = $1`,
        [commonId, oldNote],
      );
      await replaceOptions(queryRunner, commonId, OLD_COMMON_OPTIONS);
    }
  }
}
