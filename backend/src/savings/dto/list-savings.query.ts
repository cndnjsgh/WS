import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  Max,
} from 'class-validator';
import { SAVE_TERMS } from '../labels';

const toList = ({ value }: { value: unknown }): unknown =>
  value === undefined || value === ''
    ? undefined
    : typeof value === 'string'
      ? value.split(',')
      : value;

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
  @Max(1000)
  page = 1;
}

export class SimilarSavingsQuery {
  @IsOptional()
  @Type(() => Number)
  @IsIn(SAVE_TERMS)
  term = 12;
}
