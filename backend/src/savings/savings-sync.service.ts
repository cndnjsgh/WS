import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { SavingsProduct } from './savings-product.entity';
import { SavingsOption } from './savings-option.entity';
import { SyncResultDto } from './dto/sync-result.dto';
import { FssBase, FssOption, toOption, toProduct } from './savings-mapper';

// 상품 하나를 가리키는 키: 금융회사 코드 + 상품 코드
const productKey = (coNo: string, code: string) => `${coNo}|${code}`;

type FssResponse = {
  result: {
    err_cd: string;
    err_msg: string;
    max_page_no: number | string;
    baseList: FssBase[];
    optionList: FssOption[];
  };
};

// 020000 은행(1금융권), 030300 저축은행(2금융권)
const GROUPS = ['020000', '030300'];

@Injectable()
export class SavingsSyncService {
  private readonly logger = new Logger(SavingsSyncService.name);

  constructor(
    private ds: DataSource,
    private config: ConfigService,
  ) {}

  @Cron('0 0 6 * * *', { timeZone: 'Asia/Seoul' }) // 매일 오전 6시
  async scheduledSync(): Promise<void> {
    try {
      const r = await this.sync();
      this.logger.log(`적금 동기화 완료: 상품 ${r.upserted}개, 판매 종료 ${r.deactivated}개`);
    } catch (e) {
      this.logger.error(`적금 동기화 실패: ${(e as Error).message}`);
    }
  }

  async sync(): Promise<SyncResultDto> {
    const key = this.config.get<string>('FSS_API_KEY');
    if (!key) throw new InternalServerErrorException('FSS_API_KEY가 설정되지 않았어요');

    const base: { b: FssBase; group: string }[] = [];
    const options: FssOption[] = [];
    for (const group of GROUPS) {
      for (let page = 1; ; page++) {
        const url = `https://finlife.fss.or.kr/finlifeapi/savingProductsSearch.json?auth=${key}&topFinGrpNo=${group}&pageNo=${page}`;
        const { result } = (await (await fetch(url)).json()) as FssResponse;
        if (result.err_cd !== '000') throw new InternalServerErrorException(`금감원 API 오류: ${result.err_msg}`);
        base.push(...result.baseList.map((b) => ({ b, group })));
        options.push(...result.optionList);
        if (page >= Number(result.max_page_no)) break;
      }
    }
    // 빈 응답으로 진행하면 모든 상품이 판매 종료가 되므로 멈춤
    if (base.length === 0) throw new InternalServerErrorException('금감원 API에서 받은 상품이 없어요');

    return this.ds.transaction(async (m) => {
      // 1. 상품 UPSERT (이번에 받은 상품은 판매 중)
      //    직접 등록 상품은 금융회사 코드가 'MANUAL'이라 공시 상품 키와 겹치지 않아 덮어쓰지 않음
      await m.upsert(SavingsProduct, base.map(({ b, group }) => toProduct(b, group)), ['finCoNo', 'finProductCode']);

      // 2. (금융회사 코드, 상품 코드) → 우리 DB id
      const products = await m.find(SavingsProduct, { select: { id: true, finCoNo: true, finProductCode: true } });
      const idByKey = new Map(products.map((p) => [productKey(p.finCoNo, p.finProductCode), p.id]));

      // 3. 옵션 UPSERT
      const rows = options
        .filter((o) => idByKey.has(productKey(o.fin_co_no, o.fin_prdt_cd)))
        .map((o) => toOption(o, idByKey.get(productKey(o.fin_co_no, o.fin_prdt_cd))!));
      await m.upsert(SavingsOption, rows, ['productId', 'saveTerm', 'rsrvType', 'intrRateType']);

      // 4. 이번 응답에 없는 상품은 판매 종료
      const result = await m
        .createQueryBuilder()
        .update(SavingsProduct)
        .set({ isActive: false })
        .where('is_active = true')
        // 직접 등록한 상품(source='manual')은 공시에 없으니 판매 종료하지 않음
        .andWhere("source = 'fss'")
        .andWhere("(fin_co_no || '|' || fin_product_code) <> ALL(:keys)", {
          keys: base.map(({ b }) => productKey(b.fin_co_no, b.fin_prdt_cd)),
        })
        .execute();

      return { upserted: base.length, deactivated: result.affected ?? 0 };
    });
  }
}
