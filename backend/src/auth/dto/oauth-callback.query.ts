import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class OAuthCallbackQuery {
    @IsString() @IsNotEmpty()
    state: string;

    @IsOptional() @IsString()
    code?: string;

    @IsOptional() @IsString()
    error?: string;
}