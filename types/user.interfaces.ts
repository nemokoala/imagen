import { CommentWithUser } from "@/lib/services/image/commentService";

export interface UserCommentsResponse {
  success: boolean;
  comments: CommentWithUser[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface User {
  id: number;
  email: string;
  nickname: string;
  profileImageUrl: string | null;
  credits: number;
  role: "user" | "admin";
  provider: "local" | "kakao" | "google";
  emailVerified: boolean;
  emailVerifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // 탈퇴 시각. 관리자 사용자 목록이 탈퇴 계정을 구분하는 데 쓴다.
  deletedAt?: string | null;
}

export interface PublicUser {
  id: number;
  nickname: string;
  profileImageUrl: string | null;
}

export interface UsersListResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
