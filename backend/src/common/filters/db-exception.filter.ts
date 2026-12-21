import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { Response } from 'express';
import { ErrorResponseDto } from '../dto/error-response.dto';

const ERRORS: Record<string, [number, string]> = {
  '23505': [HttpStatus.CONFLICT, '이미 존재하는 값이에요'],
  '23503': [HttpStatus.CONFLICT, '연결된 데이터가 없거나 남아 있어요'],
  '23514': [HttpStatus.BAD_REQUEST, '허용되지 않는 값이에요'],
  '22P02': [HttpStatus.BAD_REQUEST, '잘못된 형식의 값이에요'],
  '22003': [HttpStatus.BAD_REQUEST, '허용 범위를 벗어난 값이에요'],
};

@Catch(QueryFailedError)
export class DbExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DbExceptionFilter.name);

  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const code = (exception.driverError as { code?: string }).code ?? '';
    const known = ERRORS[code];
    if (!known)
      this.logger.error(
        `DB 오류 ${code}: ${exception.message}`,
        exception.stack,
      );
    const [status, message] = known ?? [
      HttpStatus.INTERNAL_SERVER_ERROR,
      '서버 오류가 발생했어요',
    ];
    const dto: ErrorResponseDto = { statusCode: status, message };
    res.status(status).json(dto);
  }
}
