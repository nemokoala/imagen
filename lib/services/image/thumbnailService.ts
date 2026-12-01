import sharp from "sharp";
import { randomUUID } from "crypto";
import { existsSync } from "fs";
import { rename, rm, writeFile } from "fs/promises";
import { sep } from "path";
import {
  THUMBNAIL_QUALITY,
  THUMBNAIL_SUFFIX,
  THUMBNAIL_WIDTH,
} from "@/constants/image.constants";

/**
 * 갤러리 카드용 썸네일. 서버 CPU가 약해서 카드를 볼 때마다 Next 이미지 최적화로 변환하지 않고,
 * 원본을 저장할 때 한 번 만들어 원본 옆에 둔다. 카드는 이 파일을 그대로(unoptimized) 받는다.
 */
export const thumbnailService = {
  thumbnailPathOf(originalPath: string): string {
    return originalPath + THUMBNAIL_SUFFIX;
  },

  /** 썸네일 경로의 원본 경로. 썸네일이 아니거나 썸네일의 썸네일 같은 이름이면 null이다. */
  originalPathOf(thumbnailPath: string): string | null {
    if (!thumbnailPath.endsWith(THUMBNAIL_SUFFIX)) return null;
    const originalPath = thumbnailPath.slice(0, -THUMBNAIL_SUFFIX.length);
    return originalPath.endsWith(THUMBNAIL_SUFFIX) ? null : originalPath;
  },

  /**
   * 원본(내용 또는 파일 경로)으로 썸네일을 만들어 저장하고 그 내용을 돌려준다.
   * 같은 썸네일을 동시에 만들 수 있으므로(저장 직후 첫 요청, 스크립트) 임시 파일에 쓴 뒤
   * 이름을 바꿔, 반쯤 쓴 파일이 내보내지지 않게 한다.
   */
  async create(
    original: Buffer | string,
    thumbnailPath: string,
  ): Promise<Buffer> {
    const output = await sharp(original)
      .resize({ width: THUMBNAIL_WIDTH, withoutEnlargement: true })
      .webp({ quality: THUMBNAIL_QUALITY })
      .toBuffer();

    const tempPath = `${thumbnailPath}.${randomUUID()}.tmp`;
    try {
      await writeFile(tempPath, output);
      await rename(tempPath, thumbnailPath);
    } catch (error) {
      await rm(tempPath, { force: true });
      throw error;
    }
    return output;
  },

  /**
   * 아직 없는 썸네일을 원본으로 만들어 저장하고 그 내용을 돌려준다(기존 이미지, 저장 때 생성 실패).
   * 공개 GET이 파일을 쓰게 되므로 imagesDir 안이고 원본이 있는 썸네일 이름일 때만 만들고,
   * 그 밖이면 null을 돌려준다. 원본을 읽지 못하는 등 만들다 실패하면 예외를 던진다.
   */
  async createMissing(
    imagesDir: string,
    thumbnailPath: string,
  ): Promise<Buffer | null> {
    const originalPath = thumbnailService.originalPathOf(thumbnailPath);
    if (
      !originalPath ||
      !thumbnailPath.startsWith(imagesDir + sep) ||
      !existsSync(originalPath)
    ) {
      return null;
    }
    return thumbnailService.create(originalPath, thumbnailPath);
  },

  /** 원본을 지울 때 썸네일도 지운다. 없으면 아무것도 하지 않는다. */
  async removeFor(originalPath: string): Promise<void> {
    await rm(thumbnailService.thumbnailPathOf(originalPath), { force: true });
  },
};
