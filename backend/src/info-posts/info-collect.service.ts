import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Parser from 'rss-parser';
import { InfoPost } from './info-post.entity';
import { CollectResultDto } from './dto/collect-result.dto';

// 같은 기사가 추적용 파라미터만 달라서 두 번 저장되지 않게
function normalizeUrl(raw: string) {
  const u = new URL(raw);
  [...u.searchParams.keys()].filter((k) => k.startsWith('utm_')).forEach((k) => u.searchParams.delete(k));
  u.hash = '';
  return u.toString();
}

// "한국경제 | 뉴스 | 경제", "매일경제 : 경제", "연합뉴스 경제 최신기사" → 언론사 이름만
function cleanPublisher(title: string | undefined) {
  const first = (title ?? '').split(/\s*[|:»]\s*/)[0].trim();
  const name = first.replace(/(\s+(경제|금융|증권|뉴스|최신기사|섹션))+$/, '').trim();
  return (name || '알 수 없음').slice(0, 100);
}

@Injectable()
export class InfoCollectService {
  private readonly logger = new Logger(InfoCollectService.name);
  private parser = new Parser({ timeout: 10000 });

  constructor(
    @InjectRepository(InfoPost) private repo: Repository<InfoPost>,
    private config: ConfigService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async scheduledCollect(): Promise<void> {
    const { inserted } = await this.collect();
    this.logger.log(`정보글 수집 완료: 새 기사 ${inserted}개`);
  }

  async collect(): Promise<CollectResultDto> {
    const feeds = (this.config.get<string>('INFO_FEEDS') ?? '')
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);
    let inserted = 0;

    for (const feedUrl of feeds) {
      try {
        const feed = await this.parser.parseURL(feedUrl);
        const publisher = cleanPublisher(feed.title);
        const rows = feed.items
          .filter((item) => item.link && item.title)
          .map((item) => ({
            url: normalizeUrl(item.link!),
            title: item.title!.trim().slice(0, 255),
            publisher,
            description: item.contentSnippet?.trim().slice(0, 300) || null,
            publishedAt: item.isoDate ? new Date(item.isoDate) : new Date(),
          }));
        if (rows.length === 0) continue;

        // 같은 url이 이미 있으면 건너뜀. 건너뛴 기사는 raw에 포함되지 않음
        const result = await this.repo.createQueryBuilder().insert().into(InfoPost).values(rows).orIgnore().execute();
        inserted += (result.raw as unknown[]).length;
      } catch (e) {
        // 한 언론사가 실패해도 나머지는 계속
        this.logger.error(`수집 실패: ${feedUrl} (${(e as Error).message})`);
      }
    }
    return { inserted };
  }
}
