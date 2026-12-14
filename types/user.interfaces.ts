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
  // 가입 약관 동의 시각과 문서 버전. 이 기능 전에 가입한 계정은 비어 있다.
  termsAgreedAt?: string | null;
  termsVersion?: string | null;
  // 서비스 안내 메일 수신 동의 시각. 비어 있으면 동의하지 않은 것이다.
  emailNoticeAgreedAt?: string | null;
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
