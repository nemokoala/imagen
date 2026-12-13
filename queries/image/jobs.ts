import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import { ImageRatio } from "@/types/image.interfaces";
import type {
  EnqueueImageJobResponse,
  ImageJob,
  ImageJobHistoryFilter,
  ImageJobHistoryResponse,
  ImageJobsResponse,
} from "@/types/imageJob.interfaces";

export const imageJobsQueryKey = ["imageJobs"] as const;
export const imageJobHistoryQueryKey = ["imageJobHistory"] as const;

// 진행 중이면 자주, 서버만 기다리는 중이면 드물게, 모두 끝났으면 멈춘다.
const pollInterval = (jobs: ImageJob[] | undefined) => {
  if (!jobs) return false;
  const active = jobs.filter(
    (job) => job.status === "PENDING" || job.status === "RUNNING",
  );
  if (active.length === 0) return false;
  return active.every((job) => job.waitingForServer) ? 15_000 : 2_000;
};

export const useImageJobsQuery = () =>
  useQuery({
    queryKey: imageJobsQueryKey,
    queryFn: async (): Promise<ImageJob[]> => {
      const response = (await FetchUtil.get(
        "/api/image-jobs",
      )) as ImageJobsResponse;
      return response.jobs;
    },
    refetchInterval: (query) => pollInterval(query.state.data),
  });

/** 프로필 생성 요청 탭. 진행 중인 요청이 보이면 10초마다 새로 받는다. */
export const useImageJobHistoryInfiniteQuery = (
  filter: ImageJobHistoryFilter,
  limit = 20,
) =>
  useInfiniteQuery({
    queryKey: [...imageJobHistoryQueryKey, filter, limit],
    queryFn: async ({ pageParam }): Promise<ImageJobHistoryResponse> =>
      (await FetchUtil.get(
        `/api/image-jobs/history?page=${pageParam}&limit=${limit}&filter=${filter}`,
      )) as ImageJobHistoryResponse,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage ? lastPage.currentPage + 1 : undefined,
    // 필터를 바꾸는 동안 이전 결과를 남겨 둔다. 비우면 요약·필터 숫자가 사라지고 목록이
    // 스켈레톤으로 바뀌었다가 돌아와 화면이 들썩인다. 요약은 필터와 상관없는 전체 값이라 그대로 맞다.
    placeholderData: keepPreviousData,
    refetchInterval: ({ state }) => {
      // 다음 페이지가 실패하면 "다시 시도"를 누를 때까지 정기 조회를 멈춘다.
      // 계속 조회하면 성공한 재조회가 실패 표시를 지워 화면 끝에서 실패할 요청을 10초마다 반복하고,
      // 재조회 동안에는 status가 error로 남은 채 다음 페이지 표시만 사라져 목록 전체가 오류 화면으로 바뀐다.
      // 그 대가로 멈춘 동안에는 진행 중 작업의 상태와 요약도 갱신되지 않는다.
      if (
        state.status === "error" &&
        state.fetchMeta?.fetchMore?.direction === "forward"
      ) {
        return false;
      }
      return state.data?.pages[0]?.summary.active ? 10_000 : false;
    },
  });

export const useEnqueueImageJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      prompt: string;
      model: string;
      ratio: ImageRatio;
      categories: string[];
      enhancePrompt: boolean;
    }): Promise<ImageJob> => {
      const response = (await FetchUtil.post(
        "/api/generate-image",
        data,
      )) as EnqueueImageJobResponse;
      return response.job;
    },
    onSuccess: () => {
      // 크레딧은 접수할 때 먼저 차감된다.
      queryClient.invalidateQueries({ queryKey: ["credit"] });
      queryClient.invalidateQueries({ queryKey: imageJobsQueryKey });
      queryClient.invalidateQueries({ queryKey: imageJobHistoryQueryKey });
    },
  });
};

/** 이미지 편집 접수. 원본·참고·마스크를 FormData로 보낸다. */
export const useEnqueueEditJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (form: FormData): Promise<ImageJob> => {
      const response = (await FetchUtil.post(
        "/api/edit-image",
        form,
      )) as EnqueueImageJobResponse;
      return response.job;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credit"] });
      queryClient.invalidateQueries({ queryKey: imageJobsQueryKey });
      queryClient.invalidateQueries({ queryKey: imageJobHistoryQueryKey });
    },
  });
};

export const useCancelImageJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobId: number): Promise<ImageJob> => {
      const response = (await FetchUtil.delete(
        `/api/image-jobs/${jobId}`,
        {},
      )) as {
        job: ImageJob;
      };
      return response.job;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["credit"] });
      queryClient.invalidateQueries({ queryKey: imageJobsQueryKey });
      queryClient.invalidateQueries({ queryKey: imageJobHistoryQueryKey });
    },
  });
};
