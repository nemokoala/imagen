/**
 * 기존 생성 이미지의 갤러리 카드용 썸네일을 만든다. 이미 있는 썸네일은 건너뛴다.
 *
 * 새 이미지는 저장할 때 썸네일을 만들고, 빠진 썸네일은 처음 요청될 때 /api/uploads가 만든다.
 * 이 스크립트는 기존 이미지의 썸네일을 미리 채워, 처음 보는 사람이 변환을 기다리지 않게 한다.
 *
 * 사용법
 *   로컬:  npm run thumbnails:local
 *   서버:  UPLOAD_PATH=<업로드 폴더> npm run thumbnails
 *   --force 를 붙이면(npm run thumbnails -- --force) 이미 있는 썸네일도 다시 만든다(크기·품질을 바꿨을 때).
 */
import { existsSync } from "fs";
import { readdir } from "fs/promises";
import { extname, join, relative, resolve } from "path";
import { THUMBNAIL_SUFFIX } from "@/constants/image.constants";
import { thumbnailService } from "@/lib/services/image/thumbnailService";

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);

async function listOriginals(imagesDir: string): Promise<string[]> {
  const originals: string[] = [];
  for (const userDir of await readdir(imagesDir, { withFileTypes: true })) {
    if (!userDir.isDirectory()) continue;
    const dir = join(imagesDir, userDir.name);
    for (const file of await readdir(dir, { withFileTypes: true })) {
      const name = file.name.toLowerCase();
      // 썸네일과 만들다 남은 임시 파일은 원본이 아니다.
      if (
        !file.isFile() ||
        name.endsWith(THUMBNAIL_SUFFIX) ||
        name.endsWith(".tmp")
      ) {
        continue;
      }
      if (IMAGE_EXTENSIONS.has(extname(name)))
        originals.push(join(dir, file.name));
    }
  }
  return originals;
}

async function main() {
  const force = process.argv.includes("--force");
  const uploadBaseDir = resolve(
    process.env.UPLOAD_PATH || join(process.cwd(), "uploads"),
  );
  const imagesDir = join(uploadBaseDir, "images");
  console.log(
    `대상 폴더: ${imagesDir}${force ? " (--force: 모두 다시 만든다)" : ""}`,
  );
  if (!existsSync(imagesDir)) {
    console.error("대상 폴더가 없습니다. UPLOAD_PATH를 확인하세요.");
    process.exit(1);
  }

  const originals = await listOriginals(imagesDir);
  let created = 0;
  let skipped = 0;
  const failed: { file: string; reason: string }[] = [];
  const startedAt = Date.now();

  // 운영 서버 CPU를 요청 처리와 나눠 쓰도록 한 장씩 만든다.
  for (const [index, original] of originals.entries()) {
    const thumbnailPath = thumbnailService.thumbnailPathOf(original);
    if (!force && existsSync(thumbnailPath)) {
      skipped++;
    } else {
      try {
        await thumbnailService.create(original, thumbnailPath);
        created++;
      } catch (error) {
        failed.push({
          file: relative(imagesDir, original),
          reason: error instanceof Error ? error.message : String(error),
        });
      }
    }
    if ((index + 1) % 100 === 0)
      console.log(`  ${index + 1}/${originals.length}`);
  }

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `원본 ${originals.length}장: 생성 ${created}, 건너뜀 ${skipped}, 실패 ${failed.length} (${seconds}초)`,
  );
  // 실패한 이미지는 카드가 원본을 Next 이미지 최적화로 받으므로 화면은 깨지지 않는다.
  // 그래서 실패가 있어도 성공으로 끝내고, 무엇이 실패했는지만 남긴다.
  for (const { file, reason } of failed)
    console.log(`  실패 ${file}: ${reason}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
