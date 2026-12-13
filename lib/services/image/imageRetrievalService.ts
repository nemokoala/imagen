import { prisma } from "../../prisma";
import { Prisma } from "@/lib/generated/prisma";
import type { Image as ImageType } from "@/types/image.interfaces";
import { ImageRatio } from "@/types/image.interfaces";
import { ApiError } from "@/lib/errors/AppError";
import { thumbnailService } from "./thumbnailService";
import { unlink } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { AUTHOR_SELECT, toPublicAuthor } from "@/lib/user/withdrawn";
import { pickAdjacentWindow } from "@/lib/image/adjacentWindow";
import { ADJACENT_PER_SIDE } from "@/constants/image.constants";

const getImageInclude = (currentUserId?: number) => ({
  // 탈퇴한 계정의 이미지도 갤러리에 남으므로, convertToImageType이 작성자를 "탈퇴한 사용자"로 바꾼다.
  user: { select: AUTHOR_SELECT },
  categories: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  // 현재 사용자가 좋아요를 눌렀는지 확인
  likes: currentUserId
    ? {
        where: { userId: currentUserId },
        select: { userId: true },
      }
    : false,
  _count: {
    select: {
      likes: true,
      comments: true,
    },
  },
});

export const imageRetrievalService = {
  /**
   * Prisma 쿼리 결과를 ImageType으로 변환하는 공통 함수
   */
  convertToImageType(image: {
    id: number;
    userId: number;
    prompt: string;
    translatedPrompt: string | null;
    enhancedPrompt: string | null;
    imageUrl: string;
    model: string;
    size: string;
    ratio: string;
    editData: string | null;
    editedImageUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
    user: Parameters<typeof toPublicAuthor>[0];
    categories: {
      id: number;
      name: string;
      slug: string;
    }[];
    likes?: { userId: number }[]; // 현재 사용자의 좋아요 여부 확인용
    _count: {
      likes: number;
      comments: number;
    };
  }): ImageType {
    const { _count, createdAt, updatedAt, categories, ratio, ...imageData } =
      image;
    return {
      ...imageData,
      ratio: (Object.values(ImageRatio).includes(ratio as ImageRatio)
        ? ratio
        : ImageRatio.RATIO_1_1) as ImageRatio,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
      user: toPublicAuthor(image.user),
      categories: categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
      })),
      likeCount: _count.likes,
      commentCount: _count.comments,
      isLiked: image.likes && image.likes.length > 0 ? true : false,
    };
  },

  async getImageById(
    id: number,
    currentUserId?: number,
  ): Promise<ImageType | null> {
    try {
      const image = await prisma.generatedImage.findUnique({
        where: { id },
        include: getImageInclude(currentUserId),
      });

      if (!image) {
        return null;
      }

      return imageRetrievalService.convertToImageType(image);
    } catch (error: unknown) {
      console.error("Error fetching image by id:", error);
      if (error instanceof ApiError) throw error;
      throw new ApiError("이미지 조회에 실패했습니다.", 500, undefined, {
        cause: error,
      });
    }
  },

  /**
   * 이웃 이미지를 한쪽에 `perSide`개씩 돌려준다. 한쪽이 모자라면 반대쪽에서 더 채워
   * 어느 이미지에서나 합쳐 `perSide * 2`개가 되게 한다(`pickAdjacentWindow`). 둘 다 지금 이미지에 가까운 순이다.
   */
  async getAdjacentImages(
    id: number,
    perSide: number = ADJACENT_PER_SIDE,
    currentUserId?: number,
  ): Promise<{ prevImages: ImageType[]; nextImages: ImageType[] }> {
    try {
      // 현재 이미지 정보 가져오기
      const currentImage = await prisma.generatedImage.findUnique({
        where: { id },
        select: { id: true, createdAt: true },
      });

      if (!currentImage) {
        return { prevImages: [], nextImages: [] };
      }

      // 반대쪽이 모자랄 때 채울 수 있게 양쪽 모두 줄 전체 칸 수만큼 가져온다
      const fetchCount = perSide * 2;

      // 이전 이미지들 (ID가 작고, 지금 이미지에 가까운 순)
      const prevImages = await prisma.generatedImage.findMany({
        where: {
          id: {
            lt: id,
          },
        },
        include: getImageInclude(currentUserId),
        orderBy: { id: "desc" },
        take: fetchCount,
      });

      // 다음 이미지들 (ID가 크고, 지금 이미지에 가까운 순)
      const nextImages = await prisma.generatedImage.findMany({
        where: {
          id: {
            gt: id,
          },
        },
        include: getImageInclude(currentUserId),
        orderBy: { id: "asc" },
        take: fetchCount,
      });

      const picked = pickAdjacentWindow(prevImages, nextImages, perSide);
      return {
        prevImages: picked.prev.map(imageRetrievalService.convertToImageType),
        nextImages: picked.next.map(imageRetrievalService.convertToImageType),
      };
    } catch (error: unknown) {
      console.error("Error fetching adjacent images:", error);
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        "이전/다음 이미지 조회에 실패했습니다.",
        500,
        undefined,
        { cause: error },
      );
    }
  },

  async getAllImages(
    page: number = 1,
    limit: number = 20,
    userId?: number,
    categorySlugs?: string[],
    currentUserId?: number,
    search?: string,
    sortBy?: string,
    order?: string,
    ratio?: string,
  ) {
    try {
      const skip = (page - 1) * limit;

      // whereClause 구성
      const whereClause: Prisma.GeneratedImageWhereInput = {};
      const conditions = [];

      if (userId) {
        conditions.push({ userId });
      }

      // 다중 카테고리: OR 조건으로 필터링 (해당 카테고리 중 하나라도 포함)
      if (categorySlugs && categorySlugs.length > 0) {
        conditions.push({
          categories: { some: { slug: { in: categorySlugs } } },
        });
      }

      // 비율 필터링
      if (ratio) {
        conditions.push({ ratio });
      }

      // 검색어 필터링: 프롬프트, 번역된 프롬프트, 보정한 묘사, 작성자 닉네임
      if (search) {
        conditions.push({
          OR: [
            { prompt: { contains: search } },
            { translatedPrompt: { contains: search } },
            { enhancedPrompt: { contains: search } },
            { user: { nickname: { contains: search } } },
          ],
        });
      }

      if (conditions.length > 0) {
        whereClause.AND = conditions;
      }

      const ALLOWED_SORT_FIELDS = [
        "id",
        "prompt",
        "model",
        "createdAt",
        "user",
        "likeCount",
        "commentCount",
      ];
      let orderByQuery: Prisma.GeneratedImageOrderByWithRelationInput = {
        createdAt: "desc",
      };

      if (sortBy && order && ALLOWED_SORT_FIELDS.includes(sortBy)) {
        const sortOrder = order as Prisma.SortOrder;
        if (sortBy === "user") {
          orderByQuery = { user: { nickname: sortOrder } };
        } else if (sortBy === "likeCount") {
          orderByQuery = { likes: { _count: sortOrder } };
        } else if (sortBy === "commentCount") {
          orderByQuery = { comments: { _count: sortOrder } };
        } else {
          orderByQuery = { [sortBy]: sortOrder };
        }
      }

      const [images, totalCount] = await Promise.all([
        prisma.generatedImage.findMany({
          where: whereClause,
          include: getImageInclude(currentUserId),
          orderBy: orderByQuery,
          skip,
          take: limit,
        }),
        prisma.generatedImage.count({
          where: whereClause,
        }),
      ]);

      // Image 타입으로 변환
      const flattenedImages = images.map((image) =>
        imageRetrievalService.convertToImageType(image),
      );

      return {
        images: flattenedImages,
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        hasNextPage: page < Math.ceil(totalCount / limit),
        hasPrevPage: page > 1,
      };
    } catch (error: unknown) {
      console.error("Error fetching all images:", error);
      if (error instanceof ApiError) throw error;
      throw new ApiError("모든 이미지 조회에 실패했습니다.", 500, undefined, {
        cause: error,
      });
    }
  },

  async deleteImage(id: number): Promise<void> {
    try {
      // 이미지 정보 조회
      const image = await prisma.generatedImage.findUnique({
        where: { id },
      });

      if (!image) {
        throw new ApiError("이미지를 찾을 수 없습니다.", 404);
      }

      // 파일시스템에서 이미지 파일 삭제
      // imageUrl 형식: /api/uploads/images/${userId}/${fileName}
      if (image.imageUrl.startsWith("/api/uploads/images/")) {
        const pathParts = image.imageUrl
          .replace("/api/uploads/images/", "")
          .split("/");
        const userId = pathParts[0];
        const fileName = pathParts[1];

        const uploadBaseDir =
          process.env.UPLOAD_PATH || join(process.cwd(), "uploads");
        const filePath = join(uploadBaseDir, "images", userId, fileName);

        if (existsSync(filePath)) {
          await unlink(filePath);
          console.log(`✅ 이미지 파일 삭제 완료: ${filePath}`);
        } else {
          console.warn(`⚠️ 이미지 파일을 찾을 수 없습니다: ${filePath}`);
        }
        await thumbnailService.removeFor(filePath);
      }

      // 데이터베이스에서 이미지 삭제 (Cascade로 좋아요와 댓글도 자동 삭제됨)
      await prisma.generatedImage.delete({
        where: { id },
      });

      console.log(`✅ 이미지 삭제 완료: ID ${id}`);
    } catch (error: unknown) {
      console.error("Error deleting image:", error);
      if (error instanceof ApiError) throw error;
      // 문구는 응답과 Discord로 나간다. 원래 오류의 메시지(파일 경로, 쿼리 인자)는 cause로만 담아 Sentry에서 본다.
      throw new ApiError("이미지 삭제에 실패했습니다.", 500, undefined, {
        cause: error,
      });
    }
  },

  async getTopLikedImages(
    limit: number = 10,
    currentUserId?: number,
  ): Promise<ImageType[]> {
    try {
      const images = await prisma.generatedImage.findMany({
        include: getImageInclude(currentUserId),
        orderBy: {
          likes: {
            _count: "desc",
          },
        },
        take: limit,
      });

      return images.map(imageRetrievalService.convertToImageType);
    } catch (error) {
      console.error("Error fetching top liked images:", error);
      throw new ApiError("인기 이미지 조회에 실패했습니다.", 500, undefined, {
        cause: error,
      });
    }
  },

  async getMonthlyRankingImages(
    limit: number = 10,
    currentUserId?: number,
  ): Promise<ImageType[]> {
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const images = await prisma.generatedImage.findMany({
        where: {
          createdAt: {
            gte: firstDayOfMonth,
          },
        },
        include: getImageInclude(currentUserId),
        orderBy: {
          likes: {
            _count: "desc",
          },
        },
        take: limit,
      });

      return images.map(imageRetrievalService.convertToImageType);
    } catch (error) {
      console.error("Error fetching monthly ranking images:", error);
      throw new ApiError("월간 랭킹 조회에 실패했습니다.", 500, undefined, {
        cause: error,
      });
    }
  },
};
