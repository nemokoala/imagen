/**
 * 공개 업로드 파일(/api/uploads)을 읽은 결과.
 * 없는 파일은 흔한 요청(지운 이미지, 봇)이라 예외 대신 결과로 돌려준다.
 */
export type ServedUploadFile =
  | { status: "ok"; body: Buffer; contentType: string }
  | { status: "not-found" }
  /** 빠진 썸네일을 만들려 했지만 원본을 읽지 못하는 등으로 실패했다. */
  | { status: "thumbnail-failed" };
