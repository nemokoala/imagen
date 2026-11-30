import { NextRequest, NextResponse } from "next/server";
import { uploadService } from "@/lib/services/upload/uploadService";

export const runtime = "nodejs";

// 없는 파일은 흔한 요청(지운 이미지, 봇)이라 ApiError·errorHandler로 보내지 않는다.
// errorHandler는 운영에서 오류마다 Discord로 알린다.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const file = await uploadService.readServedFile((await params).path);

    if (file.status === "not-found") {
      return new NextResponse("File not found", { status: 404 });
    }
    if (file.status === "thumbnail-failed") {
      // 캐시하지 않는 오류를 돌려 카드가 원본을 Next 이미지 최적화로 받게 한다.
      // 원본을 썸네일 주소로 대신 보내면 카드마다 1MB가 넘는 PNG가 1년 동안 캐시된다.
      return new NextResponse("Thumbnail unavailable", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return new NextResponse(new Uint8Array(file.body), {
      headers: {
        "Content-Type": file.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Error serving image:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
