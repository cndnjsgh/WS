// 백엔드 응답 DTO와 같은 모양
export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
};

export type IdResponse = { id: string };

/* ---------- 게시판 ---------- */
export type PostListItem = {
  id: string;
  title: string;
  author: string;
  authorIsAdmin: boolean;
  likeCount: number;
  liked: boolean;
  viewCount: number;
  commentCount: number;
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
  viewCount: number;
  createdAt: string;
  updatedAt: string | null;
};

export type PostLink = { id: string; title: string; likeCount: number };

export type PostNav = { prev: PostLink | null; next: PostLink | null; author: string; authorOthers: PostLink[] };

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

/* ---------- 적금 ---------- */
export type PreferenceItem = { name: string; rate: number };

export type SavingsListItem = {
  id: number;
  bankName: string;
  name: string;
  topRate: number | null;
  baseRate: number | null;
  bookmarked: boolean;
  taxFree: boolean;
  govMatching: boolean;
};

export type SavingsOption = {
  saveTerm: number;
  rsrvType: string;
  rsrvTypeName: string;
  intrRateType: 'S' | 'M';
  intrRateTypeName: string;
  baseRate: number | null;
  maxRate: number | null;
};

export type SavingsDetail = {
  id: number;
  bankName: string;
  name: string;
  finGroup: '1금융권' | '2금융권';
  signupWay: string | null;
  signupEligibility: string;
  signupMember: string | null;
  preferentialCondition: string | null;
  preferences: PreferenceItem[];
  maxLimit: number | null;
  startDay: string;
  endDay: string | null;
  isActive: boolean;
  manual: boolean; // WS가 직접 등록한 상품 (공시 아님)
  taxFree: boolean;
  govMatching: boolean;
  note: string | null;
  bookmarked: boolean;
  options: SavingsOption[];
};

export type BookmarkItem = {
  productId: number;
  bankName: string;
  name: string;
  isActive: boolean;
  bookmarkedAt: string;
  topRate: number | null;
};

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
  taxFree: boolean;
  govMatching: boolean;
  note: string | null;
  principal: number;
  interest: number;
  afterTaxInterest: number;
};

export type RecommendResponse = { items: RecommendItem[]; excludedByLimit: number };

/* ---------- 뉴스 ---------- */
export type InfoPost = {
  id: string;
  title: string;
  url: string;
  publisher: string;
  description: string | null;
  likeCount: number;
  liked: boolean;
  commentCount: number;
  publishedAt: string;
};

/* ---------- 메인 ---------- */
export type HomeResponse = {
  productCount: number;
  bestRates: { term: number; rate: number; productId: number; bankName: string; name: string }[];
  top5: RecommendItem[];
  news: { id: string; title: string; publisher: string; publishedAt: string }[];
  newProducts: { productId: number; bankName: string; name: string; startDay: string; isNew: boolean }[];
  popularPosts: PostLink[];
  bookmarks: {
    count: number;
    items: { productId: number; bankName: string; name: string; isActive: boolean; topRate: number | null }[];
  } | null;
};

/* ---------- 마이페이지 ---------- */
export type LinkedAuth = { provider: 'GOOGLE' | 'KAKAO' | 'NAVER'; linkedAt: string; lastLoginAt: string | null };

export type MySummary = { bookmarkCount: number; postCount: number; commentCount: number; receivedLikes: number };

export type MyPost = {
  id: string;
  title: string;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string | null;
};

export type MyComment = {
  id: string;
  content: string;
  edited: boolean;
  createdAt: string;
  target: 'post' | 'info';
  postId: string;
  postTitle: string;
};
