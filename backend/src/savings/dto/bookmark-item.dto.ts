export type BookmarkRow = { productId: number; bankName: string; name: string; isActive: boolean; bookmarkedAt: Date };

export class BookmarkItemDto {
  productId: number;
  bankName: string;
  name: string;
  isActive: boolean;
  bookmarkedAt: Date;

  static from(r: BookmarkRow): BookmarkItemDto {
    return {
      productId: r.productId,
      bankName: r.bankName,
      name: r.name,
      isActive: r.isActive,
      bookmarkedAt: r.bookmarkedAt,
    };
  }
}
