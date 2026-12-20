import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CommentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content: string;
}
