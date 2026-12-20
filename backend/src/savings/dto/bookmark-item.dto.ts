export type BookmarkRow = {
  productId: number;
  bankName: string;
  name: string;
  isActive: boolean;
  bookmarkedAt: Date;
  topRate: number | null;
};

export class BookmarkItemDto {
  productId: number;
  bankName: string;
  name: string;
  isActive: boolean;
  bookmarkedAt: Date;
  topRate: number | null; // 12개월 최고 금리

  static from(r: BookmarkRow): BookmarkItemDto {
    return {
      productId: r.productId,
      bankName: r.bankName,
      name: r.name,
      isActive: r.isActive,
      bookmarkedAt: r.bookmarkedAt,
      topRate: r.topRate,
    };
  }
}
