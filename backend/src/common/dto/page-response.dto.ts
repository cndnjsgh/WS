export class PageResponseDto<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;

  static of<T>(
    items: T[],
    total: number,
    page: number,
    size = 20,
  ): PageResponseDto<T> {
    return { items, total, page, totalPages: Math.ceil(total / size) };
  }
}
