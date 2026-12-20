export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
};

export type PostListItem = {
  id: string;
  title: string;
  author: string;
  authorIsAdmin: boolean;
  likeCount: number;
  liked: boolean;
  createdAt: string;
};

export type PostDetail = {
  id: string;
  title: string;
  content: string;
  authorId: string;
  author: string;
  authorIsAdmin: boolean;
  likeCount: number;
  liked: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type IdResponse = { id: string };

export type LikeStatus = { liked: boolean; likeCount: number };

export type CommentItem = {
  id: string;
  content: string;
  authorId: string;
  author: string;
  authorIsAdmin: boolean;
  edited: boolean;
  createdAt: string;
};

export type SavingsListItem = { id: number; bankName: string; name: string; topRate: number | null };

export type SavingsOption = {
  saveTerm: number;
  rsrvType: string;
  rsrvTypeName: string;
  intrRateType: string;
  intrRateTypeName: string;
  baseRate: number | null;
  maxRate: number | null;
};

export type SavingsDetail = {
  id: number;
  bankName: string;
  name: string;
  signupWay: string | null;
  signupEligibility: string;
  signupMember: string | null;
  preferentialCondition: string | null;
  maxLimit: number | null;
  startDay: string;
  endDay: string | null;
  isActive: boolean;
  bookmarked: boolean;
  options: SavingsOption[];
};

export type BookmarkItem = { productId: number; bankName: string; name: string; isActive: boolean; bookmarkedAt: string };

export type PreferenceItem = { name: string; rate: number };

export type RecommendItem = {
  rank: number;
  productId: number;
  bankName: string;
  finGroup: '1금융권' | '2금융권';
  name: string;
  signupWay: string | null;
  signupMember: string | null;
  preferentialCondition: string | null;
  maxLimit: number | null;
  startDay: string;
  endDay: string | null;
  rsrvType: 'S' | 'F';
  rsrvTypeName: string;
  intrRateType: 'S' | 'M';
  intrRateTypeName: string;
  baseRate: number;
  maxRate: number;
  preferences: PreferenceItem[];
  principal: number;
  interest: number;
  afterTaxInterest: number;
};

export type RecommendResponse = { items: RecommendItem[]; excludedByLimit: number };

export type InfoPost = {
  id: string;
  title: string;
  url: string;
  publisher: string;
  description: string | null;
  likeCount: number;
  liked: boolean;
  publishedAt: string;
};

export type LinkedAuth = { provider: 'GOOGLE' | 'KAKAO' | 'NAVER'; linkedAt: string };
