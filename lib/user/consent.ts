// 가입 동의 항목과 판단. 가입 폼·카카오 가입 화면·프로필 수정과 서버가 함께 쓰므로 서버 전용 모듈을 가져오지 않는다.

/** 가입 화면이 보내는 동의 값. 앞의 셋은 필수, emailNotice(서비스 안내 메일 수신)는 선택이다. */
export interface SignupConsent {
  ageConfirmed: boolean;
  termsAgreed: boolean;
  privacyAgreed: boolean;
  emailNotice: boolean;
}

export const REQUIRED_CONSENT_KEYS = [
  "ageConfirmed",
  "termsAgreed",
  "privacyAgreed",
] as const satisfies readonly (keyof SignupConsent)[];

export const EMPTY_SIGNUP_CONSENT: SignupConsent = {
  ageConfirmed: false,
  termsAgreed: false,
  privacyAgreed: false,
  emailNotice: false,
};

/** 필수 항목에 모두 동의했는지. 가입 화면이 버튼을 누를 때 본다. */
export function hasRequiredConsent(consent: SignupConsent): boolean {
  return REQUIRED_CONSENT_KEYS.every((key) => consent[key]);
}

/**
 * 요청 본문의 동의 값을 읽는다. 본문 JSON이 그대로 들어오므로 필수 항목은 정확히 true일 때만 동의로 본다
 * ("true" 문자열이나 1은 동의가 아니다). 필수 항목이 하나라도 빠지면 null이다.
 * 선택 항목도 true일 때만 켠다. 동의하지 않은 것을 동의한 것으로 남기면 안 되기 때문이다.
 */
export function readSignupConsent(
  value: unknown,
): { emailNotice: boolean } | null {
  if (typeof value !== "object" || value === null) return null;
  const fields = value as Record<string, unknown>;
  if (!REQUIRED_CONSENT_KEYS.every((key) => fields[key] === true)) return null;
  return { emailNotice: fields.emailNotice === true };
}

/**
 * 전체 동의가 켜진 상태인지. 화면에 보이는 항목이 모두 켜져야 켜진다.
 * 메일을 받을 수 없는 계정(카카오가 이메일을 주지 않은 계정)에는 메일 항목이 없으므로 빼고 본다.
 */
export function isAllConsentChecked(
  consent: SignupConsent,
  withEmailNotice: boolean,
): boolean {
  return (
    hasRequiredConsent(consent) && (!withEmailNotice || consent.emailNotice)
  );
}

/** 전체 동의를 누른 결과. 보이지 않는 메일 항목은 켜지 않는다. */
export function setAllConsent(
  checked: boolean,
  withEmailNotice: boolean,
): SignupConsent {
  return {
    ageConfirmed: checked,
    termsAgreed: checked,
    privacyAgreed: checked,
    emailNotice: checked && withEmailNotice,
  };
}

/**
 * 안내 메일 수신 설정을 저장할 때 User.emailNoticeAgreedAt에 넣을 값.
 * 이미 동의해 둔 상태로 다시 저장하면(프로필 수정은 바꾸지 않은 값도 함께 보낸다) 처음 동의한 시각을 그대로 둔다.
 * 메일을 받을 수 없는 계정이면 늘 null이다.
 */
export function nextEmailNoticeAgreedAt({
  current,
  agreed,
  canReceive,
  now,
}: {
  current: Date | null;
  agreed: boolean;
  canReceive: boolean;
  now: Date;
}): Date | null {
  if (!agreed || !canReceive) return null;
  return current ?? now;
}
