import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class ListSavingsQuery {
  @IsOptional()
  @Type(() => Number)
  @IsIn([6, 12, 24, 36])
  term?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  bank?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;
}
