import { isAxiosError } from 'axios';

export function errorMessage(err: unknown, fallback = '요청에 실패했어요'): string {
  if (isAxiosError<{ message?: string }>(err)) return err.response?.data?.message ?? fallback;
  return fallback;
}

export function errorStatus(err: unknown): number | undefined {
  return isAxiosError(err) ? err.response?.status : undefined;
}
