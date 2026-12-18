import { IsString, Length, Matches } from "class-validator";

export class SignupDto {
    @IsString()
    @Length(2, 20)
    @Matches(/^[가-힣a-zA-Z0-9_]+$/, { message: '한글, 영문, 숫자, _만 쓸 수 있어요' })
    nickname: string;
}