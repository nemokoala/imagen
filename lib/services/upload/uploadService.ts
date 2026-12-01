import { existsSync } from "fs";
import { readFile } from "fs/promises";
import { extname, join, resolve, sep } from "path";
import { thumbnailService } from "@/lib/services/image/thumbnailService";
import type { ServedUploadFile } from "@/types/upload.interfaces";

// 공개로 내보내는 폴더. 편집 대기열 입력(job-inputs) 같은 나머지 폴더는 내보내지 않는다.
const SERVED_DIRS = ["images", "profiles"];

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

export const uploadService = {
  /**
   * /api/uploads 경로 조각으로 공개 업로드 파일을 읽는다.
   * 아직 없는 갤러리 카드 썸네일(기존 이미지, 저장 때 생성 실패)이면 원본으로 만들어 돌려준다.
   */
  async readServedFile(pathSegments: string[]): Promise<ServedUploadFile> {
    // 환경 변수로 설정된 업로드 경로 사용 (기본값: process.cwd()/uploads)
    const baseDir = resolve(
      process.env.UPLOAD_PATH || join(process.cwd(), "uploads"),
    );
    // 최종 경로를 풀어서 허용한 폴더 안인지 본다. ".."이나 인코딩된 "/"로 다른 폴더를 읽지 못하게 한다.
    const filePath = resolve(baseDir, ...pathSegments);
    const isServed = SERVED_DIRS.some((dir) =>
      filePath.startsWith(join(baseDir, dir) + sep),
    );
    if (!isServed) return { status: "not-found" };

    if (existsSync(filePath)) {
      return {
        status: "ok",
        body: await readFile(filePath),
        contentType:
          CONTENT_TYPES[extname(filePath).toLowerCase()] ?? "image/png",
      };
    }

    try {
      const thumbnail = await thumbnailService.createMissing(
        join(baseDir, "images"),
        filePath,
      );
      return thumbnail
        ? { status: "ok", body: thumbnail, contentType: "image/webp" }
        : { status: "not-found" };
    } catch (error) {
      console.error("썸네일 생성 실패:", filePath, error);
      return { status: "thumbnail-failed" };
    }
  },
};
