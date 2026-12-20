import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class ListPostsQuery {
  @IsOptional()
  @IsIn(['latest', 'popular'])
  sort: 'latest' | 'popular' = 'latest';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  // 게시판 검색어 (뉴스도 이 DTO를 쓰지만 q는 쓰지 않음)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  q?: string;
}
