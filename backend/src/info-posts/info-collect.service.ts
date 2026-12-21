import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { InfoPost } from './info-post.entity';
import { CollectResultDto } from './dto/collect-result.dto';
import {
  FSC_PRESS_LIST_URL,
  FSC_PUBLISHER,
  parsePressBody,
  parsePressList,
  pressDate,
  pressUrl,
} from './fsc-press';

const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; WS-portfolio)' };
const MAX_DETAILS = 20;

@Injectable()
export class InfoCollectService {
  private readonly logger = new Logger(InfoCollectService.name);

  constructor(@InjectRepository(InfoPost) private repo: Repository<InfoPost>) {}

  @Cron(CronExpression.EVERY_HOUR)
  async scheduledCollect(): Promise<void> {
    const { inserted } = await this.collect();
    this.logger.log(`금융위원회 보도자료 수집 완료: 새 글 ${inserted}개`);
  }

  async collect(): Promise<CollectResultDto> {
    let list: ReturnType<typeof parsePressList>;
    try {
      list = parsePressList(await this.fetchText(FSC_PRESS_LIST_URL));
    } catch (e) {
      this.logger.error(
        `보도자료 목록을 읽지 못했어요: ${(e as Error).message}`,
      );
      return { inserted: 0 };
    }
    if (list.length === 0) {
      this.logger.warn(
        '보도자료 목록에서 글을 찾지 못했어요. 페이지 구조가 바뀌었는지 확인하세요',
      );
      return { inserted: 0 };
    }

    const urls = list.map((item) => pressUrl(item.id));
    const saved = await this.repo.find({
      select: { url: true },
      where: { url: In(urls) },
    });
    const savedUrls = new Set(saved.map((p) => p.url));
    const fresh = list
      .filter((item) => !savedUrls.has(pressUrl(item.id)))
      .slice(0, MAX_DETAILS);

    let inserted = 0;
    for (const item of fresh) {
      const url = pressUrl(item.id);
      let description: string | null = null;
      try {
        description = parsePressBody(await this.fetchText(url));
      } catch (e) {
        this.logger.warn(
          `보도자료 본문을 읽지 못했어요: ${url} (${(e as Error).message})`,
        );
      }
      const result = await this.repo
        .createQueryBuilder()
        .insert()
        .into(InfoPost)
        .values({
          url,
          title: item.title.slice(0, 255),
          publisher: FSC_PUBLISHER,
          description,
          publishedAt: pressDate(item.date),
        })
        .orIgnore()
        .execute();
      inserted += (result.raw as unknown[]).length;
      await new Promise((r) => setTimeout(r, 500));
    }
    return { inserted };
  }

  private async fetchText(url: string): Promise<string> {
    const res = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.text();
  }
}
