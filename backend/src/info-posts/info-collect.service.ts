import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Parser from 'rss-parser';
import { InfoPost } from './info-post.entity';
import { CollectResultDto } from './dto/collect-result.dto';

function normalizeUrl(raw: string) {
  const u = new URL(raw);
  [...u.searchParams.keys()].filter((k) => k.startsWith('utm_')).forEach((k) => u.searchParams.delete(k));
  u.hash = '';
  return u.toString();
}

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

        const result = await this.repo.createQueryBuilder().insert().into(InfoPost).values(rows).orIgnore().execute();
        inserted += (result.raw as unknown[]).length;
      } catch (e) {
        this.logger.error(`수집 실패: ${feedUrl} (${(e as Error).message})`);
      }
    }
    return { inserted };
  }
}
