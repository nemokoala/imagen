/**
 * 주소의 번호(경로 `/users/[id]`, 쿼리 `?remix=12` 등)를 양의 안전 정수로 읽는다. 아니면 null.
 * parseInt는 "12abc"를 12로 읽어 다른 사람의 행을 가리키게 되므로, 숫자만으로 된 1 이상의 값만 받는다.
 * "012"처럼 앞에 0이 붙은 값과 소수·지수 표기·공백도 받지 않는다.
 */
export function parseIdParam(value: string | null | undefined): number | null {
  if (value == null || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
