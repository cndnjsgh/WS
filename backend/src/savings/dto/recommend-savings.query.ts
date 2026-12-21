import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { TARGETS } from '../recommend/target-classifier';
import { SAVE_TERMS } from '../labels';

export const RECOMMEND_SORTS = ['total', 'base', 'recent'] as const;
export type RecommendSort = (typeof RECOMMEND_SORTS)[number];

const toList = ({ value }: { value: unknown }): unknown =>
  value === undefined || value === ''
    ? undefined
    : typeof value === 'string'
      ? value.split(',')
      : value;

export class RecommendSavingsQuery {
  @Type(() => Number)
  @IsInt()
  @Min(10000)
  @Max(10000000)
  monthly: number;

  @Type(() => Number)
  @IsIn(SAVE_TERMS)
  term: number;

  @IsOptional()
  @Transform(toList)
  @IsIn(['S', 'F'], { each: true })
  rsrvTypes?: string[];

  @IsOptional()
  @Transform(toList)
  @IsIn(['020000', '030300'], { each: true })
  finGroups?: string[];

  @IsOptional()
  @Transform(toList)
  @IsIn([...TARGETS], { each: true })
  targets?: string[];

  @IsOptional()
  @IsIn([...RECOMMEND_SORTS])
  sort: RecommendSort = 'total';
}
