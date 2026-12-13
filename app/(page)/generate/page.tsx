"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Sparkles,
  Download,
  Eye,
  Maximize2,
  Clock,
} from "lucide-react";
import Image from "next/image";
import { Layout } from "@/components/layout/Layout";
import { useLocalModelHealthQuery } from "@/queries/image/queries";
import { ModelSelect } from "@/components/image-gen/ModelSelect";
import { CreditDisplay } from "@/components/image-gen/CreditDisplay";
import { AttendanceChip } from "@/components/attendance/AttendanceChip";
import { useGetUserCredit } from "@/queries/auth/queries";
import { useGetCreditSettingsQuery } from "@/queries/admin/creditSettings";
import { useGetPromptEnhancementQuery } from "@/queries/admin/llmSettings";
import { useQueryClient } from "@tanstack/react-query";
import {
  RecommendPrompt,
  RecommendPromptRef,
} from "@/components/image-gen/RecommendPrompt";
import { CategorySelect } from "@/components/image-gen/CategorySelect";
import { PromptEnhanceCheckbox } from "@/components/image-gen/PromptEnhanceCheckbox";
import { Model } from "@/types/model.interfaces";
import { ImageRatio } from "@/types/image.interfaces";
import type { ImageJob } from "@/types/imageJob.interfaces";
import {
  CLOUD_MODELS,
  LOCAL_MODELS,
  MODEL_RATIO_CONFIG,
  isLocalModel,
} from "@/constants/model.constants";
import { MODEL_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { cn, downloadImage, parseAspectRatio } from "@/lib/utils";
import { useSuggestCategories } from "@/queries/category/mutations";
import Link from "next/link";
import { useScrollStore } from "@/stores/scrollStore";
import { ImageFullscreenViewer } from "@/components/common/ImageFullscreenViewer";
import { ImageEditForm } from "@/components/image-gen/ImageEditForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { RatioShape } from "@/components/common/RatioShape";
import { PlainButton } from "@/components/ui/plain-button";
import { GenerationLoader } from "@/components/image-gen/GenerationLoader";
import { ImageJobQueue } from "@/components/image-gen/ImageJobQueue";
import {
  useEnqueueEditJobMutation,
  useEnqueueImageJobMutation,
  useImageJobsQuery,
} from "@/queries/image/jobs";
import { WIDE_CONTAINER, WIDE_PAGE_GUTTER } from "@/constants/layout.constants";
import { TRACKED_JOB_STORAGE_KEY } from "@/constants/image.constants";
import { PROMPT_ENHANCE_STORAGE_KEY } from "@/constants/prompt.constants";
import { usePushPermissionPrompt } from "@/hooks/use-push-permission-prompt";

/** 캔버스 틀 크기를 계산할 때 쓰는 가로/세로 비 */
const RATIO_VALUE: Record<ImageRatio, number> = {
  [ImageRatio.RATIO_1_1]: 1,
  [ImageRatio.RATIO_16_9]: 16 / 9,
  [ImageRatio.RATIO_9_16]: 9 / 16,
};

export default function ImageGenPage() {
  const [activeTab, setActiveTab] = useState<"generate" | "edit">("generate");
  const [resultMode, setResultMode] = useState<"generate" | "edit">("generate");
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageId, setImageId] = useState<number | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [ratio, setRatio] = useState<ImageRatio>(ImageRatio.RATIO_1_1);
  const [displayRatio, setDisplayRatio] = useState<ImageRatio>(
    ImageRatio.RATIO_1_1,
  );
  // 결과 틀의 가로/세로 비. 편집 결과는 원본 비율을 따라 displayRatio와 다를 수 있어 실제 크기로 정한다.
  const [displayAspect, setDisplayAspect] = useState(1);
  // 편집 탭에서 고른 원본의 가로/세로 비. 편집 결과도 이 모양이라 결과 전 틀에 쓴다.
  const [editSourceAspect, setEditSourceAspect] = useState<number | null>(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  // 프롬프트 보정. 생성·편집 탭이 같은 값을 쓴다. 기본은 켜짐이고 사용자가 바꾼 값을 기억한다.
  // 서버 렌더와 맞추려고 저장값은 마운트 뒤에 읽는다.
  const [enhancePrompt, setEnhancePrompt] = useState(true);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(PROMPT_ENHANCE_STORAGE_KEY);
      if (stored !== null) setEnhancePrompt(stored === "true");
    } catch {}
  }, []);
  // 사용자가 바꿀 때 저장한다.
  const handleEnhancePromptChange = (checked: boolean) => {
    setEnhancePrompt(checked);
    try {
      localStorage.setItem(PROMPT_ENHANCE_STORAGE_KEY, String(checked));
    } catch {}
  };
  // 관리자가 보정을 꺼 두면 체크박스를 잠그고 보정 없이 접수한다. 설정을 받기 전에는 허용으로 본다.
  // 서버가 실행할 때 다시 확인하므로 여기서 놓쳐도 보정되지 않는다.
  const { data: promptEnhancement } = useGetPromptEnhancementQuery();
  const isEnhanceAllowed = promptEnhancement?.enhanceEnabled !== false;

  const queryClient = useQueryClient();
  const { setScrollPos } = useScrollStore();
  const resultImageRef = useRef<HTMLDivElement>(null);
  const recommendPromptRef = useRef<RecommendPromptRef>(null);

  const { data: localHealth, isLoading: isLocalHealthLoading } =
    useLocalModelHealthQuery();
  // 클라우드 모델은 상태 확인 대상이 아니므로 늘 켜져 있다고 본다.
  const isModelHealthy = useCallback(
    (modelValue: Model) =>
      isLocalModel(modelValue)
        ? localHealth?.models[modelValue] === true
        : true,
    [localHealth],
  );

  const { data: credit, isLoading: isCreditLoading } = useGetUserCredit();
  const {
    data: creditSettings,
    isLoading: isCreditSettingsLoading,
    error: creditSettingsError,
  } = useGetCreditSettingsQuery();

  const isCreditModelEnabled = useCallback(
    (modelValue: Model) => {
      const option = MODEL_CREDIT_SETTINGS[modelValue];
      return option && creditSettings
        ? creditSettings[option.enabledKey]
        : false;
    },
    [creditSettings],
  );

  // healthCheck에 따라 기본 모델 계산
  const defaultModel = useMemo(() => {
    const onlineLocalModel = LOCAL_MODELS.find(
      (item) => isModelHealthy(item) && isCreditModelEnabled(item),
    );
    if (onlineLocalModel) return onlineLocalModel;

    return (
      CLOUD_MODELS.find((item) => isCreditModelEnabled(item)) ?? Model.DALL_E_3
    );
  }, [isModelHealthy, isCreditModelEnabled]);

  // 사용자가 수동으로 선택한 모델 (없으면 기본 모델 사용)
  const [manualModel, setManualModel] = useState<Model | null>(null);

  // 실제 사용할 모델 (수동 선택이 있으면 그것을, 없으면 기본 모델 사용)
  const model = manualModel ?? defaultModel;
  const isSelectedModelEnabled = isCreditModelEnabled(model);
  const isSelectedModelHealthy = isModelHealthy(model);
  // 로컬 모델은 서버가 꺼져 있어도 대기열에 넣을 수 있다.
  const isSelectedModelAvailable =
    isSelectedModelEnabled && (isSelectedModelHealthy || isLocalModel(model));

  const handleModelChange = (value: Model) => {
    setManualModel(value);
    // 변경된 모델이 현재 비율을 지원하지 않으면 1:1로 리셋
    const supported = MODEL_RATIO_CONFIG[value]?.supportedRatios ?? [];
    if (!supported.includes(ratio)) {
      setRatio(ImageRatio.RATIO_1_1);
    }
  };

  // AI 카테고리 추천
  const {
    mutate: suggestCategories,
    mutateAsync: suggestCategoriesAsync,
    isPending: isSuggestingCategories,
    isError: isSuggestingCategoriesError,
  } = useSuggestCategories((suggestedSlugs) => {
    if (suggestedSlugs.length > 0) {
      setSelectedCategories(suggestedSlugs);
    }
  });

  const handleClickRecommendPrompt = (prompt: string) => {
    suggestCategories(prompt);
    setPrompt(prompt);
  };

  const showResult = useCallback(
    (
      result: {
        imageUrl: string;
        id: number;
        ratio?: ImageRatio;
        size?: string;
      },
      mode: "generate" | "edit",
    ) => {
      const resultRatio = result.ratio ?? ratio;
      setImageUrl(result.imageUrl);
      setImageId(result.id);
      setDisplayRatio(resultRatio);
      setDisplayAspect(parseAspectRatio(result.size, RATIO_VALUE[resultRatio]));
      toast.success(
        mode === "edit" ? "이미지 편집 완료!" : "이미지 생성 완료!",
        {
          description:
            mode === "edit"
              ? "편집한 이미지가 갤러리에 저장됐습니다."
              : "AI가 이미지를 생성했습니다.",
        },
      );
      recommendPromptRef.current?.refresh(); // 추천 프롬프트 새로고침
      resultImageRef.current?.scrollIntoView({ behavior: "smooth" });
      queryClient.invalidateQueries({ queryKey: ["credit"] });
      queryClient.removeQueries({ queryKey: ["galleryImagesInfinite"] });
      queryClient.removeQueries({ queryKey: ["userImagesInfinite"] });
      setScrollPos(0);
    },
    [ratio, queryClient, setScrollPos],
  );

  // 생성·편집은 모두 생성 요청으로 접수하고 이 화면에서 끝까지 따라간다.
  // 로컬 모델은 AI 서버가 꺼져 있으면 대기열에 맡기고 화면을 풀어 준다.
  const { mutateAsync: enqueueImageJob, isPending: isEnqueuing } =
    useEnqueueImageJobMutation();
  const { mutateAsync: enqueueEditJob, isPending: isEnqueuingEdit } =
    useEnqueueEditJobMutation();
  const { data: imageJobs } = useImageJobsQuery();
  const { offerForJob: offerPushPrompt } = usePushPermissionPrompt();
  const [trackedJobId, setTrackedJobId] = useState<number | null>(null);
  const trackedJob = imageJobs?.find((job) => job.id === trackedJobId);
  const hasImageJobs = (imageJobs?.length ?? 0) > 0;

  const trackJob = useCallback((jobId: number | null) => {
    setTrackedJobId(jobId);
    try {
      if (jobId === null) sessionStorage.removeItem(TRACKED_JOB_STORAGE_KEY);
      else sessionStorage.setItem(TRACKED_JOB_STORAGE_KEY, String(jobId));
    } catch {}
  }, []);

  // 서버 렌더와 첫 렌더를 맞추려고 저장된 번호는 마운트 뒤에 읽는다.
  const [storedJobId, setStoredJobId] = useState<number | null>(null);
  useEffect(() => {
    try {
      const value = Number(sessionStorage.getItem(TRACKED_JOB_STORAGE_KEY));
      if (Number.isInteger(value) && value > 0) setStoredJobId(value);
    } catch {}
  }, []);

  // 목록을 받은 뒤 그 작업이 아직 목록에 있으면 요청 내용을 폼에 되살리고 이어서 따라간다.
  // 그사이 끝났다면 아래 추적 효과가 바로 결과(또는 실패 안내)를 보여준다.
  useEffect(() => {
    if (storedJobId === null || !imageJobs) return;
    setStoredJobId(null);
    const job = imageJobs.find((item) => item.id === storedJobId);
    if (!job) {
      trackJob(null);
      return;
    }
    const mode = job.kind === "EDIT" ? "edit" : "generate";
    setActiveTab(mode);
    setResultMode(mode);
    // 보정 체크박스는 되살리지 않는다. 다음 요청에 쓸 사용자 선택(저장값)이고, 작업의 값은 관리자가 꺼 둔 동안
    // 접수했으면 false라 그 선택을 덮어 관리자가 다시 켜도 꺼진 채로 남는다.
    if (job.kind === "GENERATE") {
      setPrompt(job.prompt);
      setRatio(job.ratio);
      if (MODEL_CREDIT_SETTINGS[job.model as Model]) {
        setManualModel(job.model as Model);
      }
    }
    trackJob(job.id);
  }, [storedJobId, imageJobs, trackJob]);

  const enqueueAndTrack = async (
    mode: "generate" | "edit",
    enqueue: () => Promise<ImageJob>,
  ) => {
    setResultMode(mode);
    setImageUrl(null);
    setImageId(null);
    try {
      const job = await enqueue();
      if (job.waitingForServer) {
        toast.info("AI 서버가 꺼져 있어 대기열에 넣었어요", {
          description: "서버가 켜지면 순서대로 처리하고 알림으로 알려드려요.",
        });
      } else {
        trackJob(job.id);
      }
      // 로컬 모델은 오래 걸려 화면을 떠나기 쉬우니, 접수한 지금 웹 푸시를 켤지 묻는다(조건은 훅이 판정).
      // 대기열 안내보다 뒤에 띄워 버튼이 있는 토스트가 맨 앞에 오게 한다.
      offerPushPrompt(job);
    } catch (error: unknown) {
      toast.error(
        (error as Error)?.message || "생성 요청을 접수하지 못했습니다.",
      );
    }
  };

  // 따라가던 작업이 끝나면 결과를 보여준다. 도중에 서버가 꺼지면 대기열에 맡기고 화면을 풀어 준다.
  useEffect(() => {
    if (!trackedJob) return;
    const mode = trackedJob.kind === "EDIT" ? "edit" : "generate";
    if (trackedJob.status === "SUCCEEDED" && trackedJob.image) {
      trackJob(null);
      showResult(trackedJob.image, mode);
    } else if (
      trackedJob.status === "FAILED" ||
      trackedJob.status === "EXPIRED" ||
      trackedJob.status === "CANCELED"
    ) {
      trackJob(null);
      toast.error(
        trackedJob.error ??
          (mode === "edit"
            ? "이미지를 편집하지 못했습니다."
            : "이미지를 생성하지 못했습니다."),
        {
          description: `${trackedJob.creditCost} 크레딧을 돌려드렸어요.`,
        },
      );
      queryClient.invalidateQueries({ queryKey: ["credit"] });
    } else if (trackedJob.status === "PENDING" && trackedJob.waitingForServer) {
      trackJob(null);
      toast.info("AI 서버가 꺼져 대기열에 맡겼어요", {
        description: "서버가 켜지면 이어서 처리하고 알림으로 알려드려요.",
      });
    }
    // 끝난 작업은 바로 추적을 풀므로 폴링으로 다시 불려도 결과를 한 번만 보여준다.
  }, [trackedJob, showResult, queryClient, trackJob]);

  const trackedJobMessage = trackedJobId
    ? trackedJob?.status === "RUNNING"
      ? trackedJob.progress
      : trackedJob?.position
        ? `대기열에서 앞의 ${trackedJob.position}개 작업을 기다리는 중입니다...`
        : "곧 시작합니다..."
    : null;

  const handleGenerate = async () => {
    if (isSuggestingCategories) return;

    if (!prompt.trim()) {
      toast.error("프롬프트를 입력해주세요", {
        description: "이미지 생성을 위한 설명을 입력해주세요.",
      });
      return;
    }

    if (isCreditSettingsLoading || creditSettingsError || !creditSettings) {
      toast.error("모델 설정을 불러올 수 없습니다", {
        description: "크레딧 설정을 확인한 뒤 다시 시도해주세요.",
      });
      return;
    }

    if (!isSelectedModelAvailable) {
      toast.error(
        isSelectedModelEnabled
          ? "현재 모델을 사용할 수 없습니다"
          : "현재 사용할 수 없는 모델입니다",
        {
          description: isSelectedModelEnabled
            ? "모델 서버 상태를 확인하거나 다른 모델을 선택해주세요."
            : "관리자 설정에서 비활성화된 모델입니다.",
        },
      );
      return;
    }

    // 크레딧 체크
    if (credit && credit < 1) {
      toast.error("크레딧이 부족합니다", {
        description: "이미지 생성을 위해 크레딧이 필요합니다.",
      });
      return;
    }

    // 카테고리 미선택 시 AI 추천 실행
    let categoriesToUse = selectedCategories;
    if (selectedCategories.length === 0) {
      try {
        const suggested = await suggestCategoriesAsync(prompt);
        if (suggested.length > 0) {
          categoriesToUse = suggested;
        }
      } catch {
        // 추천 실패해도 생성은 계속 진행
      }
    }

    await enqueueAndTrack("generate", () =>
      enqueueImageJob({
        prompt,
        model,
        ratio,
        categories: categoriesToUse,
        enhancePrompt: enhancePrompt && isEnhanceAllowed,
      }),
    );
  };

  useEffect(() => {
    if (prompt.length === 0 && selectedCategories.length > 0) {
      setSelectedCategories([]);
    }
  }, [prompt, selectedCategories]);

  // 저장된 작업을 되살리는 중에도 생성 중으로 그려, 새로고침 직후 빈 미리보기가 잠깐 보이지 않게 한다.
  const isPending =
    isEnqueuing ||
    isEnqueuingEdit ||
    trackedJobId !== null ||
    storedJobId !== null;
  const handleImageEdit = (form: FormData) =>
    enqueueAndTrack("edit", () => enqueueEditJob(form));
  const isGenerateDisabled =
    isPending ||
    isSuggestingCategories ||
    !prompt.trim() ||
    (credit ?? 0) < 1 ||
    isCreditSettingsLoading ||
    Boolean(creditSettingsError) ||
    !creditSettings ||
    !isSelectedModelAvailable;

  const isModelStatusLoading = isLocalHealthLoading || isCreditSettingsLoading;
  const isSelectedModelOffline =
    isLocalModel(model) && !isModelStatusLoading && !isSelectedModelHealthy;
  const selectedCreditCost =
    creditSettings && MODEL_CREDIT_SETTINGS[model]
      ? creditSettings[MODEL_CREDIT_SETTINGS[model].creditKey]
      : undefined;
  const generateHint =
    !isCreditLoading && (credit ?? 0) < 1
      ? "크레딧이 부족합니다. 다음 충전일까지 기다려주세요."
      : !isModelStatusLoading && creditSettings && !isSelectedModelAvailable
        ? "선택한 모델을 지금 쓸 수 없어요. 다른 모델을 골라주세요."
        : isSelectedModelOffline
          ? "AI 서버가 꺼져 있어요. 대기열에 넣어 두면 서버가 켜질 때 순서대로 생성돼요."
          : null;

  // 캔버스 틀은 결과가 있으면 결과의 실제 모양, 없으면 앞으로 나올 모양으로 그린다.
  // 생성은 고른 비율 그대로 나오고, 편집은 원본 비율을 따른다. 원본을 고르기 전에는 1:1 틀이다.
  const canvasMode = isPending ? resultMode : activeTab;
  const frameAspect = imageUrl
    ? displayAspect
    : canvasMode === "edit"
      ? (editSourceAspect ?? 1)
      : RATIO_VALUE[ratio];
  const frameStyle = { "--r": frameAspect } as CSSProperties;
  // 틀이 캔버스 안에 가로·세로 모두 들어가도록 컨테이너 단위로 너비를 정한다.
  const frameClass =
    "aspect-[var(--r)] w-[min(100cqw,calc(68svh*var(--r)))] lg:w-[min(100cqw,calc(100cqh*var(--r)))]";
  const canvasTitle = isPending
    ? resultMode === "edit"
      ? "편집 중"
      : "생성 중"
    : imageUrl
      ? resultMode === "edit"
        ? "편집된 이미지"
        : "생성된 이미지"
      : "미리보기";

  return (
    <Layout.Content
      className={cn("py-4 md:py-6 lg:overflow-hidden", WIDE_PAGE_GUTTER)}
    >
      <div
        className={cn(
          WIDE_CONTAINER,
          "grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-rows-[minmax(0,1fr)] lg:gap-6",
          // 대기열 컬럼은 작업이 있을 때만 만든다. 빈 트랙이어도 간격은 생기기 때문이다.
          // 대기열 너비(펼침·접힘)는 컬럼 안에서 정하므로 트랙은 auto다.
          hasImageJobs
            ? "lg:grid-cols-[400px_minmax(0,1fr)_auto]"
            : "lg:grid-cols-[400px_minmax(0,1fr)]",
        )}
      >
        {/* 설정 패널: 데스크톱에서는 안쪽만 스크롤되고 생성 버튼은 아래에 고정된다 */}
        <aside className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card lg:min-h-0">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="min-w-0">
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                이미지 생성
              </h1>
              <p className="truncate text-xs text-muted-foreground">
                프롬프트를 쓰고 모델과 비율을 골라주세요
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <CreditDisplay credit={credit ?? 0} isLoading={isCreditLoading} />
              <AttendanceChip />
            </div>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(value) =>
              setActiveTab(value as "generate" | "edit")
            }
            className="flex min-h-0 flex-1 flex-col gap-0"
          >
            <div className="px-5 pt-4">
              <TabsList aria-label="이미지 작업 선택" className="w-full">
                <TabsTrigger value="generate" disabled={isPending}>
                  이미지 생성
                </TabsTrigger>
                <TabsTrigger value="edit" disabled={isPending}>
                  이미지 편집
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent
              value="generate"
              className="mt-0 flex min-h-0 flex-col"
            >
              <div className="space-y-6 px-5 py-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                <div className="space-y-3">
                  <label
                    htmlFor="generate-prompt"
                    className="block text-sm font-medium text-subtitle"
                  >
                    프롬프트
                  </label>
                  <Textarea
                    id="generate-prompt"
                    placeholder="원하는 이미지를 자세히 설명해주세요... 예: 귀여운 고양이가 라면을 먹는 모습, 카툰 스타일, 밝은 색상"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-[120px] resize-none bg-background"
                    disabled={isPending}
                  />
                  <PromptEnhanceCheckbox
                    id="generate-enhance-prompt"
                    checked={enhancePrompt}
                    onCheckedChange={handleEnhancePromptChange}
                    allowed={isEnhanceAllowed}
                    disabled={isPending}
                    description="AI가 프롬프트를 자세한 영어 묘사로 보강해 생성해요. 보강한 묘사는 이미지 페이지에 공개돼요."
                  />
                  <RecommendPrompt
                    ref={recommendPromptRef}
                    setPrompt={handleClickRecommendPrompt}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-subtitle">AI 모델</p>
                  <ModelSelect
                    model={model}
                    setModel={handleModelChange}
                    isModelHealthy={isModelHealthy}
                    isHealthLoading={isLocalHealthLoading}
                  />
                </div>

                {/* 비율 선택 */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-subtitle">비율</p>
                  <SegmentedControl
                    aria-label="비율"
                    value={ratio}
                    onValueChange={setRatio}
                    className="grid w-full grid-cols-3"
                  >
                    {Object.values(ImageRatio).map((r) => {
                      const supported =
                        MODEL_RATIO_CONFIG[model]?.supportedRatios.includes(
                          r,
                        ) ?? true;
                      return (
                        <SegmentedControlItem
                          key={r}
                          value={r}
                          disabled={isPending || !supported}
                        >
                          <RatioShape ratio={r} />
                          {r}
                        </SegmentedControlItem>
                      );
                    })}
                  </SegmentedControl>
                </div>

                {/* 카테고리 선택 */}
                <CategorySelect
                  selectedCategories={selectedCategories}
                  onCategoriesChange={setSelectedCategories}
                  disabled={isPending}
                  isSuggesting={isSuggestingCategories}
                  isSuggestingCategoriesError={isSuggestingCategoriesError}
                />
              </div>

              <div className="sticky bottom-0 border-t border-border bg-card/95 px-5 py-4 backdrop-blur-sm lg:static">
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerateDisabled}
                  className="h-11 w-full text-base font-semibold"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      생성 중...
                    </>
                  ) : (
                    <>
                      {isSelectedModelOffline ? (
                        <Clock className="h-4 w-4" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      {isSelectedModelOffline ? "대기열에 추가" : "이미지 생성"}
                      {selectedCreditCost !== undefined && (
                        <span className="text-sm font-normal opacity-80">
                          · {selectedCreditCost} 크레딧
                        </span>
                      )}
                    </>
                  )}
                </Button>
                {generateHint && (
                  <p className="mt-2 text-center text-xs text-muted-foreground">
                    {generateHint}
                  </p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="edit" className="mt-0 flex min-h-0 flex-col">
              <ImageEditForm
                isPending={isPending}
                isAvailable={isCreditModelEnabled(Model.QWEN_IMAGE_21)}
                isOffline={
                  !isLocalHealthLoading && !isModelHealthy(Model.QWEN_IMAGE_21)
                }
                creditCost={creditSettings?.qwenImage21}
                onSubmit={handleImageEdit}
                enhancePrompt={enhancePrompt}
                onEnhancePromptChange={handleEnhancePromptChange}
                enhanceAllowed={isEnhanceAllowed}
                onSourceAspectChange={setEditSourceAspect}
              />
            </TabsContent>
          </Tabs>
        </aside>

        {/* 결과 캔버스 */}
        <section
          ref={resultImageRef}
          aria-label="결과"
          className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card lg:min-h-0"
        >
          <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border px-5 py-2.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                {canvasTitle}
              </h2>
              {(imageUrl || canvasMode === "generate") && (
                <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {/* 편집 결과의 ratio는 가장 가까운 비율일 뿐이라 실제 모양과 다를 수 있다 */}
                  {!imageUrl
                    ? ratio
                    : resultMode === "edit"
                      ? "원본 비율"
                      : displayRatio}
                </span>
              )}
            </div>

            {imageUrl && !isPending && (
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsFullscreenOpen(true)}
                  aria-label="크게 보기"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadImage(imageUrl)}
                >
                  <Download className="h-4 w-4" />
                  다운로드
                </Button>
                {imageId && (
                  <Button size="sm" asChild>
                    <Link href={`/image/${imageId}`}>
                      <Eye className="h-4 w-4" />
                      게시물 보기
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center bg-muted/40 bg-[radial-gradient(circle,var(--color-border)_1px,transparent_1px)] bg-[length:20px_20px] p-4 [container-type:inline-size] md:p-6 lg:min-h-0 lg:flex-1 lg:p-8 lg:[container-type:size]">
            {isPending ? (
              <GenerationLoader
                message={trackedJobMessage}
                mode={resultMode}
                startedAt={trackedJob?.createdAt}
                className={frameClass}
                style={frameStyle}
              />
            ) : imageUrl ? (
              <PlainButton
                onClick={() => setIsFullscreenOpen(true)}
                aria-label="크게 보기"
                className={cn(
                  "relative cursor-zoom-in overflow-hidden rounded-2xl bg-background shadow-xl shadow-black/10 ring-1 ring-border animate-in fade-in zoom-in-95 duration-500",
                  frameClass,
                )}
                style={frameStyle}
              >
                <Image
                  src={imageUrl}
                  alt={
                    resultMode === "edit" ? "편집된 이미지" : "생성된 이미지"
                  }
                  fill
                  className={
                    resultMode === "edit" ? "object-contain" : "object-cover"
                  }
                  unoptimized
                />
              </PlainButton>
            ) : (
              <div
                className={cn(
                  "flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-background/60 p-6 text-center",
                  frameClass,
                )}
                style={frameStyle}
              >
                <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft">
                  <Sparkles className="size-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {activeTab === "edit"
                      ? "편집한 이미지가 여기에 표시됩니다"
                      : "생성한 이미지가 여기에 표시됩니다"}
                  </p>
                  {activeTab === "generate" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {ratio} 비율로 만들어져요.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        <ImageJobQueue />
      </div>

      {imageUrl && (
        <ImageFullscreenViewer
          open={isFullscreenOpen}
          onOpenChange={setIsFullscreenOpen}
          src={imageUrl}
          alt="생성된 이미지 전체보기"
          ratio={displayRatio}
        />
      )}
    </Layout.Content>
  );
}
