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
  edited: boolean;
  createdAt: string;
};
