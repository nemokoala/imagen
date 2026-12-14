import { describe, expect, it } from "vitest";
import { ImageRatio } from "@/types/image.interfaces";
import type { ImageJob } from "@/types/imageJob.interfaces";
import { describeImageJob } from "./imageJobStatus";

const baseJob: ImageJob = {
  id: 1,
  kind: "GENERATE",
  model: "qwen-image-2.1",
  prompt: "고양이",
  enhancePrompt: false,
  enhancedPrompt: null,
  ratio: ImageRatio.RATIO_1_1,
  status: "PENDING",
  creditCost: 5,
  progress: null,
  error: null,
  position: null,
  waitingForServer: false,
  image: null,
  createdAt: "2026-12-14T00:00:00.000Z",
  finishedAt: null,
  expiresAt: "2026-12-17T00:00:00.000Z",
};

const job = (overrides: Partial<ImageJob>): ImageJob => ({
  ...baseJob,
  ...overrides,
});

describe("describeImageJob", () => {
  it("AI 서버를 기다리는 생성·편집 요청은 종류에 맞는 안내를 고른다", () => {
    expect(
      describeImageJob(job({ waitingForServer: true, position: 3 })),
    ).toEqual({ key: "waitingForServerGenerate" });
    expect(
      describeImageJob(job({ kind: "EDIT", waitingForServer: true })),
    ).toEqual({ key: "waitingForServerEdit" });
  });

  it("대기 중이면 앞에 남은 작업 수를, 없으면 곧 시작한다고 알린다", () => {
    expect(describeImageJob(job({ position: 2 }))).toEqual({
      key: "jobsAhead",
      values: { count: 2 },
    });
    expect(describeImageJob(job({ position: null }))).toEqual({
      key: "startingSoon",
    });
  });

  it("실행 중이면 서버 진행 문장을 번역하지 않고 그대로 쓴다", () => {
    expect(
      describeImageJob(job({ status: "RUNNING", progress: "이미지 생성 중" })),
    ).toEqual({ text: "이미지 생성 중" });
    expect(describeImageJob(job({ status: "RUNNING" }))).toEqual({
      key: "running",
    });
  });

  it("완성 시각이 있으면 상대 시각과 함께 보인다", () => {
    expect(
      describeImageJob(
        job({ status: "SUCCEEDED", finishedAt: "2026-12-14T01:00:00.000Z" }),
      ),
    ).toEqual({
      key: "succeededAgo",
      values: { finishedAt: "2026-12-14T01:00:00.000Z" },
    });
    expect(describeImageJob(job({ status: "SUCCEEDED" }))).toEqual({
      key: "succeeded",
    });
  });

  it("취소하면 돌려준 크레딧을 알린다", () => {
    expect(describeImageJob(job({ status: "CANCELED" }))).toEqual({
      key: "canceled",
      values: { credits: 5 },
    });
  });

  it("실패·만료는 서버가 남긴 사유를 그대로 쓰고, 없으면 기본 실패 문구를 쓴다", () => {
    for (const status of ["FAILED", "EXPIRED"] as const) {
      expect(
        describeImageJob(job({ status, error: "서버 응답 없음" })),
      ).toEqual({
        key: "failed",
        values: { error: "서버 응답 없음", credits: 5 },
      });
      expect(describeImageJob(job({ status }))).toEqual({
        key: "failedNoReason",
        values: { credits: 5 },
      });
    }
  });
});
