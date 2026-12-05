import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * db 테스트가 이미지·편집 입력을 쓰는 폴더. 비워 두면 코드가 실제 ./uploads에 쓰고,
 * 워커의 고아 폴더 정리가 실제 job-inputs를 지운다(활성 목록은 테스트 DB에서 오므로 비어 있다).
 */
export const DB_TEST_UPLOAD_PATH = join(tmpdir(), "imagegen-db-test-uploads");
