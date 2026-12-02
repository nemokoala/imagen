import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { thumbnailService } from "./thumbnailService";

export const imageGenerationService = {
  /**
   * 이미지 버퍼를 파일 시스템에 저장하고 접근 경로를 반환한다.
   * 생성 결과는 모두 생성 요청 완료(imageJobService.complete)에서 이 함수로 저장한다.
   */
  async saveImageBufferToFileSystem(
    imageBuffer: Buffer,
    userId: number,
  ): Promise<string> {
    // 저장할 디렉토리 생성 (환경 변수 우선, 기본값 process.cwd()/uploads)
    const uploadBaseDir =
      process.env.UPLOAD_PATH || join(process.cwd(), "uploads");

    const uploadDir = join(uploadBaseDir, "images", userId.toString());
    await mkdir(uploadDir, { recursive: true });

    // 파일명 생성 (timestamp + random string)
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileName = `${timestamp}_${randomString}.png`;
    const filePath = join(uploadDir, fileName);

    // 파일 저장
    await writeFile(filePath, imageBuffer);
    console.log("🔍 [DEBUG] Saved file to:", filePath);

    // 갤러리 카드용 썸네일을 저장할 때 한 번 만든다(카드를 볼 때마다 서버에서 변환하지 않도록).
    // 실패해도 이미지 저장은 그대로 두고, 썸네일은 처음 요청될 때 /api/uploads가 다시 만든다.
    await thumbnailService
      .create(imageBuffer, thumbnailService.thumbnailPathOf(filePath))
      .catch((error) =>
        console.error(
          "썸네일 생성 실패(첫 요청 때 다시 만든다):",
          filePath,
          error,
        ),
      );
    // API 라우트를 통한 접근 경로 반환
    return `/api/uploads/images/${userId}/${fileName}`;
  },

  // 모델 서버가 꺼져 있는 것은 정상적인 상태이므로 throw하지 않고 false를 반환한다
  async stableHealthCheck(): Promise<boolean> {
    try {
      const response = await fetch(
        `${process.env.STABLE_DIFFUSION_API_URL}/user`,
        { signal: AbortSignal.timeout(3000) },
      );

      return response.ok;
    } catch {
      return false;
    }
  },

  async comfyUIHealthCheck(): Promise<boolean> {
    try {
      const COMFY_URL = process.env.COMFYUI_URL || "http://127.0.0.1:8188";

      // ComfyUI의 system_stats 엔드포인트로 헬스체크
      const response = await fetch(`${COMFY_URL}/system_stats`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(2000),
      });

      return response.ok;
    } catch {
      return false;
    }
  },
};
