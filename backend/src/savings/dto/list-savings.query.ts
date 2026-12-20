import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { SAVE_TERMS } from '../labels';

// "하늘은행,별빛은행"과 banks=하늘은행&banks=별빛은행 둘 다 배열로
const toList = ({ value }: { value: unknown }): unknown =>
  value === undefined || value === '' ? undefined : typeof value === 'string' ? value.split(',') : value;

export class ListSavingsQuery {
  @IsOptional()
  @Type(() => Number)
  @IsIn(SAVE_TERMS)
  term?: number;

  @IsOptional()
  @Transform(toList)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  banks?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;
}

// 상세 화면의 "비슷한 적금" 기간
export class SimilarSavingsQuery {
  @IsOptional()
  @Type(() => Number)
  @IsIn(SAVE_TERMS)
  term = 12;
}
