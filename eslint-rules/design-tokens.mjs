// 디자인 토큰 강제 규칙 (`no-restricted-syntax` 셀렉터 모음).
//
// 컴포넌트는 `styles/tokens.css`의 의미 토큰(bg-primary, text-success …)만 쓴다.
// Tailwind 팔레트 클래스와 임의 색 값은 클래스 문자열에 나오면 막는다.
// 클래스 문자열은 JSX 속성·cn()·cva() 인자·상수 모두 문자열 리터럴이나 템플릿 조각이라
// Literal·TemplateElement 두 노드만 보면 된다. 새 의존성 없이 기본 규칙으로 처리한다.
//
// 막지 않는 것:
// - white/black: 사진 위 글자·스크림(`text-white`, `bg-black/50`)은 테마와 무관하게 늘 같아야 한다.
// - 따옴표 안 hex 문자열("#ED4956"): 에디터 색상 견본처럼 사용자가 고르는 콘텐츠 값이다.
// 자세한 기준은 docs/design-system.md

const UTILITY =
  "(?:bg|text|border|border-[xytrbl]|ring|ring-offset|outline|from|via|to|fill|stroke|shadow|inset-shadow|divide|placeholder|decoration|caret|accent)";

const PALETTE =
  "(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)";

// esquery 정규식은 `/`를 담을 수 없어서 투명도 접미사(`/30`)는 패턴에 넣지 않는다.
// 접두 부분만 맞으면 걸리므로 `bg-red-500/30`도 잡힌다.
const PALETTE_CLASS = `\\b${UTILITY}-${PALETTE}-\\d{2,3}\\b`;
const ARBITRARY_COLOR = `\\b${UTILITY}-\\[(?:#|rgba?\\(|hsla?\\(|oklch\\(|oklab\\(|lab\\(|lch\\(|color\\()`;

const PALETTE_MESSAGE =
  "Tailwind 팔레트 색 클래스(bg-red-500 등) 대신 의미 토큰(bg-destructive, text-success, text-muted-foreground 등)을 쓴다. 필요한 역할이 없으면 styles/tokens.css에 토큰을 먼저 추가한다.";
const ARBITRARY_MESSAGE =
  "임의 색 값(bg-[#fee500] 등) 대신 styles/tokens.css에 토큰을 정의하고 그 이름(bg-kakao 등)을 쓴다.";

// 원시 토큰은 유틸리티로 노출하지 않지만 `bg-(--palette-…)`나 `bg-[var(--palette-…)]`로는
// 여전히 닿을 수 있다. 컴포넌트 코드의 문자열에 원시 토큰 이름이 나오면 막는다.
const PRIMITIVE_TOKEN = "--palette-";
const PRIMITIVE_MESSAGE =
  "원시 토큰(--palette-*)은 컴포넌트에서 직접 쓰지 않는다. 의미 토큰(bg-primary 등)을 쓰거나 styles/tokens.css에 의미 토큰을 추가한다.";

/** `no-restricted-syntax`에 그대로 넘기는 항목 목록 */
export const designTokenRestrictions = [
  { selector: `Literal[value=/${PALETTE_CLASS}/]`, message: PALETTE_MESSAGE },
  {
    selector: `TemplateElement[value.raw=/${PALETTE_CLASS}/]`,
    message: PALETTE_MESSAGE,
  },
  {
    selector: `Literal[value=/${ARBITRARY_COLOR}/]`,
    message: ARBITRARY_MESSAGE,
  },
  {
    selector: `TemplateElement[value.raw=/${ARBITRARY_COLOR}/]`,
    message: ARBITRARY_MESSAGE,
  },
  {
    selector: `Literal[value=/${PRIMITIVE_TOKEN}/]`,
    message: PRIMITIVE_MESSAGE,
  },
  {
    selector: `TemplateElement[value.raw=/${PRIMITIVE_TOKEN}/]`,
    message: PRIMITIVE_MESSAGE,
  },
];
