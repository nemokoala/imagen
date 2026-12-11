/**
 * JSON-LD <script> 블록에 넣을 문자열을 만든다.
 *
 * JSON.stringify는 < 를 그대로 두므로 값에 </script>가 있으면 블록이 닫히고 뒤에 오는 태그가 HTML로 읽힌다.
 * 이미지 상세의 프롬프트·닉네임처럼 사용자가 넣은 값이 들어가므로 < 를 \u003c(백슬래시와 u003c, 여섯 글자)로 바꾼다(Next.js 문서의 권장 방식).
 * JSON 문자열 안의 \u003c는 파싱하면 다시 < 가 되어 검색 엔진이 읽는 값은 그대로다.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
