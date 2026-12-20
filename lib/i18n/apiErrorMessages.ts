import { useCallback } from "react";
import { useLocale } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
} from "@/constants/user.constants";
import { NICKNAME_LENGTH_MESSAGE } from "@/lib/user/nickname";

/**
 * API가 돌려주는 오류 문구(한국어)의 영어 번역.
 *
 * 서버는 오류를 한국어 한 벌로 만들고(Discord·Sentry 로그도 같은 문구를 쓴다), 화면에 보일 때
 * FetchUtil이 이 표로 현재 언어에 맞춘다. 서버 문구를 바꾸거나 새로 만들면 여기에도 같은 문구를 넣는다.
 * apiErrorMessages.test.ts가 소스의 ApiError 문구가 모두 여기 있는지 검사한다.
 *
 * 키는 서버 문구와 글자 하나까지 같아야 한다. 이 파일은 클라이언트 번들에 들어가므로
 * 서버 모듈을 import하지 않고 순수 상수 파일만 가져온다.
 * 성공 응답의 message(댓글 작성·좋아요 등)도 화면에 토스트로 보이므로 함께 둔다.
 */
export const API_ERROR_MESSAGES_EN: Record<string, string> = {
  // 공통
  "서버 에러가 발생했습니다.": "Something went wrong on the server.",
  "요청이 겹쳐 처리하지 못했습니다. 잠시 후 다시 시도해주세요.":
    "Your request collided with another one. Please try again shortly.",
  "요청 형식이 올바르지 않습니다.": "The request format is invalid.",
  "관리자 권한이 필요합니다.": "Admin access is required.",
  "권한이 없습니다.": "You don't have permission.",

  // 계정·인증
  "사용자를 찾을 수 없습니다.": "User not found.",
  "유효하지 않은 사용자 ID입니다.": "Invalid user ID.",
  "탈퇴했거나 없는 계정입니다.":
    "This account doesn't exist or has been deleted.",
  "이미 탈퇴했거나 없는 계정입니다.":
    "This account doesn't exist or has already been deleted.",
  "이미 탈퇴한 계정입니다.": "This account has already been deleted.",
  "관리자 계정은 탈퇴할 수 없습니다.": "Admin accounts can't be deleted.",
  "생성 중인 이미지가 있어 지금은 탈퇴할 수 없습니다. 생성이 끝난 뒤 다시 시도해주세요.":
    "You can't delete your account while an image is being generated. Try again after it finishes.",
  "비밀번호를 입력해주세요.": "Please enter your password.",
  "비밀번호가 일치하지 않습니다.": "Incorrect password.",
  "이메일 또는 비밀번호가 올바르지 않습니다.": "Incorrect email or password.",
  "이메일, 비밀번호, 닉네임은 필수 입력 항목입니다.":
    "Email, password, and nickname are required.",
  "이메일과 비밀번호는 필수 입력 항목입니다.":
    "Email and password are required.",
  "유효한 이메일 주소를 입력해주세요.": "Please enter a valid email address.",
  "비밀번호는 최소 6자 이상이어야 합니다.":
    "Password must be at least 6 characters.",
  "사용할 수 없는 닉네임입니다.": "This nickname isn't allowed.",
  "이미 사용 중인 이메일입니다.": "This email is already in use.",
  "이미 사용 중인 닉네임입니다.": "This nickname is already taken.",
  "닉네임 형식이 올바르지 않습니다.": "Invalid nickname format.",
  [NICKNAME_LENGTH_MESSAGE]: `Nickname must be ${NICKNAME_MIN_LENGTH}–${NICKNAME_MAX_LENGTH} characters.`,
  "다른 방법으로 가입된 이메일입니다.":
    "This email is registered with a different sign-in method.",
  "카카오 로그인으로 가입된 계정입니다. 카카오 로그인을 사용해주세요.":
    "This account was created with Kakao. Please log in with Kakao.",
  "Google 로그인으로 가입된 계정입니다. Google 로그인을 사용해주세요.":
    "This account was created with Google. Please sign in with Google.",
  "유효하지 않은 토큰입니다.": "Invalid token.",
  "액세스 토큰이 없습니다.": "Access token is missing.",
  "리프레시 토큰이 없습니다.": "Refresh token is missing.",
  "유효하지 않은 리프레시 토큰입니다.": "Invalid refresh token.",
  "로그인이 완료되었습니다.": "You're logged in.",
  "로그아웃이 완료되었습니다.": "You're logged out.",
  "액세스 토큰이 갱신되었습니다.": "Access token refreshed.",
  "회원가입이 완료되었습니다. 인증 메일을 확인해주세요.":
    "You're signed up. Check your email to verify your account.",
  "필수 약관에 모두 동의해주세요.": "Please agree to all required items.",

  // 이메일 인증
  "이메일을 입력해주세요.": "Please enter your email.",
  "가입된 이메일을 찾을 수 없습니다.": "No account found with this email.",
  "소셜 로그인 계정은 이메일 인증 재발송 대상이 아닙니다.":
    "Social login accounts don't need email verification.",
  "이미 이메일 인증이 완료된 계정입니다.":
    "This account's email is already verified.",
  "이메일 인증이 완료되지 않았습니다. 받은 편지함을 확인하거나 인증 메일을 다시 요청해주세요.":
    "Your email isn't verified yet. Check your inbox or request a new verification email.",
  "이메일 인증 토큰이 없습니다.": "Email verification token is missing.",
  "유효하지 않은 이메일 인증 링크입니다.": "Invalid verification link.",
  "이메일 인증 링크가 만료되었습니다. 다시 인증 메일을 요청해주세요.":
    "This verification link has expired. Please request a new verification email.",
  "인증 메일을 다시 보냈습니다. 받은 편지함을 확인해주세요.":
    "Verification email sent again. Please check your inbox.",
  "이메일 인증이 완료되었습니다. 이제 로그인할 수 있습니다.":
    "Your email is verified. You can now log in.",
  "메일 서버 설정이 완료되지 않았습니다.": "The mail server isn't configured.",
  "인증 메일 전송에 실패했습니다. 메일 설정을 확인해주세요.":
    "Couldn't send the verification email. Please check the mail settings.",

  // 카카오 로그인 (콜백이 ?error=로 로그인 화면에 넘긴다)
  "카카오 로그인이 취소되었습니다.": "Kakao login was canceled.",
  "인증 코드를 받을 수 없습니다.": "Couldn't get the authorization code.",
  "카카오 OAuth 설정이 완료되지 않았습니다.": "Kakao login isn't configured.",
  "카카오 토큰을 받을 수 없습니다.": "Couldn't get a token from Kakao.",
  "카카오 사용자 정보를 가져올 수 없습니다.":
    "Couldn't get your Kakao profile.",
  "카카오 로그인을 시작할 수 없습니다.": "Couldn't start Kakao login.",
  "카카오 로그인 정보가 올바르지 않습니다.": "Invalid Kakao login details.",
  "카카오 로그인 중 오류가 발생했습니다.":
    "Something went wrong during Kakao login.",

  // Google 로그인 (콜백이 ?error=로 로그인 화면에 넘긴다)
  "Google 로그인이 취소되었습니다.": "Google login was canceled.",
  "Google 로그인 설정이 완료되지 않았습니다.": "Google login isn't configured.",
  "로그인 요청이 만료되었습니다. 다시 시도해주세요.":
    "Your login request expired. Please try again.",
  "Google 토큰을 받을 수 없습니다.": "Couldn't get a token from Google.",
  "Google 계정 정보를 확인할 수 없습니다.":
    "Couldn't verify your Google account details.",
  "Google 로그인 정보가 올바르지 않습니다.": "Invalid Google login details.",
  "이메일 인증을 마친 Google 계정만 사용할 수 있습니다.":
    "Only Google accounts with a verified email can be used.",
  "Google 로그인 중 오류가 발생했습니다.":
    "Something went wrong during Google login.",

  // 소셜 가입 (약관 동의 화면)
  "가입 정보가 없거나 만료되었습니다. 처음부터 다시 시작해주세요.":
    "Your sign-up details are missing or expired. Please start over.",
  "이미 가입된 계정입니다. 다시 로그인해주세요.":
    "This account is already registered. Please log in again.",

  // 프로필 이미지
  "지원되지 않는 이미지 형식입니다. (jpg, jpeg, png, gif, webp만 지원)":
    "Unsupported image format. (Only jpg, jpeg, png, gif, and webp are supported.)",
  "파일 크기는 5MB를 초과할 수 없습니다.": "Files can't be larger than 5MB.",
  "프로필 이미지 파일 저장에 실패했습니다.": "Couldn't save the profile image.",

  // 이미지 생성·편집
  "프롬프트가 필요합니다.": "A prompt is required.",
  "지원하지 않는 모델입니다.": "This model isn't supported.",
  "현재 사용할 수 없는 모델입니다.": "This model isn't available right now.",
  "크레딧이 부족합니다.": "You don't have enough credits.",
  "이미지 파일을 선택해주세요.": "Please choose an image file.",
  "이미지는 파일당 10MB 이하여야 합니다.":
    "Each image must be 10MB or smaller.",
  "PNG, JPEG, WebP 이미지만 사용할 수 있습니다.":
    "Only PNG, JPEG, and WebP images are supported.",
  "편집 지시문이 필요합니다.": "Edit instructions are required.",
  "원본 이미지가 필요합니다.": "An original image is required.",
  "편집 영역 마스크는 PNG여야 합니다.": "The edit mask must be a PNG.",
  "편집을 지원하지 않는 모델입니다.": "This model doesn't support editing.",
  "이 모델은 칠한 곳만 편집하기를 지원하지 않습니다.":
    "This model doesn't support editing only the painted area.",
  "잘못된 작업 ID입니다.": "Invalid job ID.",
  "작업을 찾을 수 없습니다.": "Job not found.",
  "이미 시작했거나 끝난 작업은 취소할 수 없습니다.":
    "Jobs that have started or finished can't be canceled.",
  "지금은 클라우드 모델로 생성할 수 없습니다. 로컬 모델을 이용해주세요.":
    "Cloud models aren't available right now. Please use a local model.",
  "오늘 클라우드 모델 생성 한도에 도달했습니다. 내일 다시 시도하거나 로컬 모델을 이용해주세요.":
    "Today's cloud model limit has been reached. Try again tomorrow or use a local model.",
  "생성 대기열이 가득 찼습니다. 잠시 후 다시 시도해주세요.":
    "The generation queue is full. Please try again shortly.",
  "프롬프트 필터를 사용할 수 없습니다. 잠시 후 다시 시도해주세요.":
    "The prompt filter is unavailable. Please try again shortly.",
  "선정적인 내용이 포함된 프롬프트는 사용할 수 없습니다. 내용을 수정해주세요.":
    "Prompts with sexual content aren't allowed. Please revise your prompt.",

  // 이미지·갤러리
  "이미지 ID가 필요합니다.": "An image ID is required.",
  "이미지 ID가 유효하지 않습니다.": "Invalid image ID.",
  "유효하지 않은 이미지 ID입니다.": "Invalid image ID.",
  "이미지를 찾을 수 없습니다.": "Image not found.",
  "이미지를 삭제할 권한이 없습니다.":
    "You don't have permission to delete this image.",
  "이미지가 삭제되었습니다.": "Image deleted.",
  "이미지 조회에 실패했습니다.": "Couldn't load images.",
  "이전/다음 이미지 조회에 실패했습니다.":
    "Couldn't load the previous or next image.",
  "모든 이미지 조회에 실패했습니다.": "Couldn't load images.",
  "이미지 삭제에 실패했습니다.": "Couldn't delete the image.",
  "인기 이미지 조회에 실패했습니다.": "Couldn't load popular images.",
  "월간 랭킹 조회에 실패했습니다.": "Couldn't load the monthly ranking.",
  "카테고리 조회에 실패했습니다.": "Couldn't load categories.",
  "카테고리 추천에 실패했습니다.": "Couldn't suggest categories.",
  "좋아요가 추가되었습니다.": "Liked.",
  "좋아요가 취소되었습니다.": "Like removed.",

  // 댓글
  "댓글 내용을 입력해주세요.": "Please enter a comment.",
  "유효하지 않은 부모 댓글입니다.": "Invalid parent comment.",
  "유효하지 않은 댓글 ID입니다.": "Invalid comment ID.",
  "댓글을 찾을 수 없습니다.": "Comment not found.",
  "댓글을 수정할 권한이 없습니다.":
    "You don't have permission to edit this comment.",
  "댓글을 삭제할 권한이 없습니다.":
    "You don't have permission to delete this comment.",
  "댓글이 작성되었습니다.": "Comment posted.",
  "댓글이 수정되었습니다.": "Comment updated.",
  "댓글이 삭제되었습니다.": "Comment deleted.",

  // 알림
  "토큰이 없습니다.": "Token is missing.",
  "토큰 형식이 올바르지 않습니다.": "Invalid token format.",
  "알림을 찾을 수 없습니다.": "Notification not found.",
  "알림을 읽음 처리했습니다.": "Notification marked as read.",
  "알림을 삭제했습니다.": "Notification deleted.",
  "이미지 관련 알림을 읽음 처리했습니다.":
    "Notifications for this image marked as read.",
  "모든 알림을 읽음 처리했습니다.": "All notifications marked as read.",
  "모든 알림을 삭제했습니다.": "All notifications deleted.",

  // 관리자 설정
  "크레딧은 정수여야 합니다.": "Credits must be a whole number.",
  "크레딧은 0 이상 1,000,000,000 이하여야 합니다.":
    "Credits must be between 0 and 1,000,000,000.",
  "메모는 문자열이어야 합니다.": "The memo must be text.",
  "메모는 200자 이하로 입력해주세요.":
    "The memo must be 200 characters or fewer.",
  "확인한 잔액은 0 이상의 정수여야 합니다.":
    "The balance you saw must be a whole number of 0 or more.",
  "잔액이 그사이 바뀌었습니다. 새 잔액을 확인하고 다시 저장해주세요.":
    "The balance changed in the meantime. Check the new balance and save again.",
  "탈퇴한 계정의 크레딧은 바꿀 수 없습니다.":
    "Credits can't be changed for a deleted account.",
  "유효한 설정 값이 아닙니다.": "Invalid setting value.",
  "출석 사용 여부는 boolean 값이어야 합니다.":
    "The attendance on/off setting must be a boolean.",
  "프롬프트 보정 설정이 올바르지 않습니다.":
    "Invalid prompt enhancement setting.",
  "선정성 필터 설정이 올바르지 않습니다.":
    "Invalid sexual content filter setting.",
  "Ollama 모델명은 공백 없이 1~120자로 입력해야 합니다.":
    "The Ollama model name must be 1–120 characters with no spaces.",

  // LLM (Gemini·Ollama)
  "GEMINI_API_KEY가 설정되지 않았습니다.": "GEMINI_API_KEY isn't set.",
  "Gemini 응답이 올바르지 않습니다.": "Gemini returned an invalid response.",
  "Gemini API 응답 시간이 초과되었습니다.": "The Gemini API timed out.",
  "Gemini API 연결 중 오류가 발생했습니다.":
    "Couldn't connect to the Gemini API.",
  "Gemini 응답에서 JSON을 찾을 수 없습니다.":
    "Couldn't find JSON in the Gemini response.",
  "Gemini API 상태 확인에 실패했습니다.":
    "Couldn't check the Gemini API status.",
  "Gemini API 연결 시간이 초과되었습니다.":
    "The Gemini API connection timed out.",
  "Gemini API 상태 확인 중 오류가 발생했습니다.":
    "Something went wrong while checking the Gemini API status.",
  "텍스트 번역에 실패했습니다.": "Couldn't translate the text.",
  "텍스트 번역 응답이 올바르지 않습니다.":
    "The translation response was invalid.",
  "AI 배포 서버 응답 시간이 초과되었습니다.": "The AI server timed out.",
  "AI 배포 서버 연결 중 오류가 발생했습니다.":
    "Couldn't connect to the AI server.",
  "편집 지시문 변환에 실패했습니다.": "Couldn't convert the edit instructions.",
  "프롬프트 보정 요청에 실패했습니다.": "Couldn't enhance the prompt.",
  "번역 및 분류 요청에 실패했습니다.": "Couldn't translate and classify.",
  "번역 및 분류 응답이 올바르지 않습니다.":
    "The translation and classification response was invalid.",
  "AI 응답에서 JSON을 찾을 수 없습니다.":
    "Couldn't find JSON in the AI response.",
  "AI 서비스 상태 확인에 실패했습니다.":
    "Couldn't check the AI service status.",
  "AI 서비스 연결 시간이 초과되었습니다.":
    "The AI service connection timed out.",
  "AI 서비스 상태 확인 중 오류가 발생했습니다.":
    "Something went wrong while checking the AI service status.",
};

const plural = (count: string, one: string, other: string) =>
  `${count} ${Number(count) === 1 ? one : other}`;

// 서버의 waitText(lib/rateLimit/rateLimiter.ts)가 만드는 남은 시간("30초", "5분").
const WAIT = "(\\d+(?:초|분))";
const waitEn = (wait: string) => {
  const count = wait.slice(0, -1);
  return wait.endsWith("초")
    ? plural(count, "second", "seconds")
    : plural(count, "minute", "minutes");
};

/**
 * 값이 끼어 있는 문구. 정규식으로 값을 뽑아 영어 문장에 다시 넣는다.
 * 고정 문구 표(API_ERROR_MESSAGES_EN)에 없을 때만 본다.
 */
export const API_ERROR_PATTERNS_EN: Array<{
  pattern: RegExp;
  to: (...groups: string[]) => string;
}> = [
  // 이미지 편집
  {
    pattern: /^참고 이미지는 최대 (\d+)장까지 사용할 수 있습니다\.$/,
    to: (max) =>
      `You can use up to ${plural(max, "reference image", "reference images")}.`,
  },
  {
    pattern:
      /^<image(\d+)>를 사용하려면 참고 이미지를 (\d+)장 이상 추가해주세요\.$/,
    to: (slot, count) =>
      `Add at least ${plural(count, "reference image", "reference images")} to use <image${slot}>.`,
  },
  {
    pattern:
      /^대기 중인 작업은 (\d+)개까지 둘 수 있습니다\. 앞선 작업이 끝난 뒤 다시 시도해주세요\.$/,
    to: (max) =>
      `You can have up to ${plural(max, "pending job", "pending jobs")}. Try again after your earlier jobs finish.`,
  },

  // 시도 제한
  {
    pattern: new RegExp(
      `^가입 요청이 너무 많습니다\\. ${WAIT} 뒤에 다시 시도해주세요\\.$`,
    ),
    to: (wait) => `Too many sign-up attempts. Try again in ${waitEn(wait)}.`,
  },
  {
    pattern: new RegExp(
      `^로그인 시도가 너무 많습니다\\. ${WAIT} 뒤에 다시 시도해주세요\\.$`,
    ),
    to: (wait) => `Too many login attempts. Try again in ${waitEn(wait)}.`,
  },
  {
    pattern: new RegExp(
      `^인증 메일 요청이 너무 많습니다\\. ${WAIT} 뒤에 다시 요청해주세요\\.$`,
    ),
    to: (wait) =>
      `Too many verification email requests. Try again in ${waitEn(wait)}.`,
  },
  {
    pattern: new RegExp(
      `^인증 메일은 ${WAIT} 뒤에 다시 요청할 수 있습니다\\.$`,
    ),
    to: (wait) =>
      `You can request another verification email in ${waitEn(wait)}.`,
  },
  {
    pattern: new RegExp(
      `^비밀번호를 여러 번 틀려 잠시 막았습니다\\. ${WAIT} 뒤에 다시 시도해주세요\\.$`,
    ),
    to: (wait) => `Too many incorrect passwords. Try again in ${waitEn(wait)}.`,
  },
  {
    pattern: new RegExp(
      `^비밀번호를 여러 번 틀린 기록이 있어 이 브라우저에서는 ${WAIT} 동안 로그인을 막았습니다\\. 전에 로그인했던 브라우저에서는 로그인할 수 있습니다\\.$`,
    ),
    to: (wait) =>
      `Too many incorrect passwords, so login from this browser is blocked for ${waitEn(wait)}. You can still log in from a browser you've used before.`,
  },
  {
    pattern: new RegExp(
      `^카테고리 추천 요청이 너무 많습니다\\. ${WAIT} 후 다시 시도해주세요\\.$`,
    ),
    to: (wait) =>
      `Too many category suggestion requests. Try again in ${waitEn(wait)}.`,
  },

  // 카테고리 추천 실패에는 LLM 서비스의 오류 문구가 붙는다. 붙은 문구도 이 표로 바꾼다.
  {
    pattern: /^카테고리 추천에 실패했습니다\. (.+)$/,
    to: (reason) =>
      `Couldn't suggest categories. ${translateApiErrorMessage(reason, "en")}`,
  },

  // LLM
  {
    pattern: /^Gemini API 요청 한도\((\d+)회\)에 도달했습니다\.$/,
    to: (limit) => `The Gemini API request limit (${limit}) has been reached.`,
  },
  // 붙은 문구는 Gemini가 준 영어 오류다.
  {
    pattern: /^Gemini API 오류: (.*)$/,
    to: (detail) => `Gemini API error: ${detail}`,
  },

  // 관리자 설정
  {
    pattern:
      /^하루 한도는 0~([\d,.\s]+) 사이의 정수이거나 제한 없음이어야 합니다\.$/,
    to: (max) =>
      `The daily limit must be a whole number from 0 to ${max}, or unlimited.`,
  },
  {
    pattern: /^일일 보상은 ([\d,.\s]+)~([\d,.\s]+) 사이의 정수여야 합니다\.$/,
    to: (min, max) =>
      `The daily reward must be a whole number from ${min} to ${max}.`,
  },
  {
    pattern: /^개근 보너스는 ([\d,.\s]+)~([\d,.\s]+) 사이의 정수여야 합니다\.$/,
    to: (min, max) =>
      `The perfect-attendance bonus must be a whole number from ${min} to ${max}.`,
  },
  {
    pattern: /^(\w+)는 0 이상의 숫자여야 합니다\.$/,
    to: (field) => `${field} must be a number of 0 or more.`,
  },
  {
    pattern: /^(\w+)는 boolean 값이어야 합니다\.$/,
    to: (field) => `${field} must be a boolean.`,
  },
  {
    pattern: /^유효하지 않은 프로바이더입니다\. \((.*)\)$/,
    to: (options) => `Invalid provider. (${options})`,
  },
  {
    pattern: /^유효하지 않은 Gemini 모델입니다\. \((.*)\)$/,
    to: (options) => `Invalid Gemini model. (${options})`,
  },
];

/** 화면에 보일 오류 문구. 번역이 없으면 서버 문구를 그대로 둔다. */
export function translateApiErrorMessage(
  message: string,
  locale: AppLocale,
): string {
  if (locale === "ko") return message;
  // 일반 객체라 "constructor" 같은 문구가 프로토타입 값을 집지 않게 자기 키만 본다.
  if (Object.hasOwn(API_ERROR_MESSAGES_EN, message)) {
    return API_ERROR_MESSAGES_EN[message];
  }
  for (const { pattern, to } of API_ERROR_PATTERNS_EN) {
    const match = message.match(pattern);
    if (match) return to(...match.slice(1));
  }
  return message;
}

/**
 * 성공 응답의 message처럼 FetchUtil이 바꾸지 않는 서버 문구를 화면 언어로 바꾸는 함수.
 * (FetchUtil은 실패 응답만 바꾼다.)
 */
export function useServerMessage(): (message: string) => string {
  const locale = useLocale();
  // effect 의존성에 넣어도 언어가 바뀔 때만 다시 돌도록 같은 함수를 돌려준다.
  return useCallback(
    (message: string) => translateApiErrorMessage(message, locale),
    [locale],
  );
}
