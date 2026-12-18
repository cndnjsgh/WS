import { errorMessage, errorStatus } from '../api/error-message';

export function postErrorMessage(err: unknown): string {
  const status = errorStatus(err);
  if (status === 403) return '권한이 없어요';
  if (status === 404) return '없는 글이에요';
  return errorMessage(err);
}
