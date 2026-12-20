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
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Download, Eye, Clock, Pencil } from "lucide-react";
import Image from "next/image";
import { Layout } from "@/components/layout/Layout";
import {
  useGetImageByIdQuery,
  useLocalModelHealthQuery,
} from "@/queries/image/queries";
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
import { PromptEnhanceSwitch } from "@/components/image-gen/PromptEnhanceSwitch";
import { Model } from "@/types/model.interfaces";
import { ImageRatio } from "@/types/image.interfaces";
import type { ImageJob } from "@/types/imageJob.interfaces";
import {
  CLOUD_MODELS,
  DEFAULT_EDIT_MODEL,
  LOCAL_MODELS,
  MODEL_RATIO_CONFIG,
  isEditModel,
  isLocalModel,
  type EditModel,
} from "@/constants/model.constants";
import { MODEL_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { cn, downloadImage, parseAspectRatio } from "@/lib/utils";
import { useSuggestCategories } from "@/queries/category/mutations";
import { Link } from "@/i18n/navigation";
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
import {
  EDIT_QUERY_PARAM,
  REMIX_QUERY_PARAM,
  canEditImage,
  fetchEditSource,
  parseStartFromImage,
  resolveRemixForm,
  type StartFromImage,
} from "@/lib/image/startFromImage";

/** 캔버스 틀 크기를 계산할 때 쓰는 가로/세로 비 */
const RATIO_VALUE: Record<ImageRatio, number> = {
  [ImageRatio.RATIO_1_1]: 1,
  [ImageRatio.RATIO_16_9]: 16 / 9,
  [ImageRatio.RATIO_9_16]: 9 / 16,
};

export default function ImageGenPage() {
  const t = useTranslations("generate");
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
  // 관리자가 보정을 꺼 두면 스위치를 잠그고 보정 없이 접수한다. 설정을 받기 전에는 허용으로 본다.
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

  // 편집 탭의 모델. 생성 탭과 고를 수 있는 모델이 달라 따로 둔다. 쓸 수 없게 되면 ModelSelect가 다른 편집 모델로 바꾼다.
  const [editModel, setEditModel] = useState<EditModel>(DEFAULT_EDIT_MODEL);
  const editCreditCost =
    creditSettings?.[MODEL_CREDIT_SETTINGS[editModel].creditKey];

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
        mode === "edit" ? t("toast.editDone") : t("toast.generateDone"),
        {
          description:
            mode === "edit"
              ? t("toast.editDoneDescription")
              : t("toast.generateDoneDescription"),
        },
      );
      recommendPromptRef.current?.refresh(); // 추천 프롬프트 새로고침
      resultImageRef.current?.scrollIntoView({ behavior: "smooth" });
      queryClient.invalidateQueries({ queryKey: ["credit"] });
      queryClient.removeQueries({ queryKey: ["galleryImagesInfinite"] });
      queryClient.removeQueries({ queryKey: ["userImagesInfinite"] });
      setScrollPos(0);
    },
    [ratio, queryClient, setScrollPos, t],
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

  // 서버 렌더와 첫 렌더를 맞추려고 저장된 작업 번호와 시작할 이미지(리믹스·편집)는 마운트 뒤에 읽는다.
  // 이미지 상세의 "이 설정으로 만들기"(?remix=<번호>)는 그 이미지의 설정을 생성 폼에,
  // "편집하기"(?edit=<번호>)는 그 이미지를 편집 원본으로 채운다(아래 효과).
  // 주소는 useSearchParams 대신 location에서 읽는다. 이 페이지는 정적 렌더링이라 useSearchParams를 쓰면
  // 레이아웃의 Suspense까지(헤더 포함) 운영 첫 HTML에서 빠지고 클라이언트에서만 그려진다.
  // 두 값을 같은 효과에서 정해, "따라갈 작업 없음"으로 잘못 보고 먼저 채우는 렌더가 없게 한다.
  const [storedJobId, setStoredJobId] = useState<number | null>(null);
  const [startFrom, setStartFrom] = useState<StartFromImage | null>(null);
  useEffect(() => {
    try {
      const value = Number(sessionStorage.getItem(TRACKED_JOB_STORAGE_KEY));
      if (Number.isInteger(value) && value > 0) setStoredJobId(value);
    } catch {}
    setStartFrom(parseStartFromImage(window.location.search));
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
    // 보정 스위치는 되살리지 않는다. 다음 요청에 쓸 사용자 선택(저장값)이고, 작업의 값은 관리자가 꺼 둔 동안
    // 접수했으면 false라 그 선택을 덮어 관리자가 다시 켜도 꺼진 채로 남는다.
    if (job.kind === "GENERATE") {
      setPrompt(job.prompt);
      setRatio(job.ratio);
      if (MODEL_CREDIT_SETTINGS[job.model as Model]) {
        setManualModel(job.model as Model);
      }
    } else if (isEditModel(job.model)) {
      // 편집은 입력 이미지를 되살릴 수 없어 모델만 맞춘다. 버튼의 크레딧·오프라인 안내가 따라가는 작업과 맞게 한다.
      setEditModel(job.model);
    }
    trackJob(job.id);
  }, [storedJobId, imageJobs, trackJob]);

  // 편집 탭 원본으로 넣을 이미지. 편집 폼은 편집 탭일 때만 있어서 페이지가 들고 있다가 내려주고, 폼이 받으면 비운다.
  const [pendingEditSource, setPendingEditSource] = useState<File | null>(null);
  const [isEditSourceLoading, setIsEditSourceLoading] = useState(false);
  const clearPendingEditSource = useCallback(
    () => setPendingEditSource(null),
    [],
  );
  // 진행 중인 원본 받기. 편집 탭을 떠나거나, 새로 받기 시작하거나, 페이지를 떠나면 멈춘다.
  const editSourceLoadRef = useRef<AbortController | null>(null);
  useEffect(() => {
    // 페이지를 떠난 뒤에 실패 안내가 다른 화면에 뜨지 않게 멈춘다.
    return () => editSourceLoadRef.current?.abort();
  }, []);
  // 갤러리 이미지나 생성 결과를 받아 편집 탭의 원본으로 넣는다. 받는 동안 원본 칸은 불러오는 중으로 보인다.
  const startEditFrom = useCallback(
    async (imageUrl: string) => {
      editSourceLoadRef.current?.abort();
      const controller = new AbortController();
      editSourceLoadRef.current = controller;
      setActiveTab("edit");
      setIsEditSourceLoading(true);
      try {
        const file = await fetchEditSource(imageUrl, {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setPendingEditSource(file);
      } catch {
        // 사용자가 멈춘 것(탭 이동·새로 받기·페이지 이동)은 실패가 아니다. 시간 제한을 넘긴 것은 실패로 알린다.
        if (!controller.signal.aborted) {
          toast.error(t("toast.editSourceFailed"), {
            description: t("toast.editSourceFailedDescription"),
          });
        }
      } finally {
        // 뒤에 시작한 받기가 있으면 그쪽이 불러오는 중 표시를 맡는다.
        if (editSourceLoadRef.current === controller) {
          editSourceLoadRef.current = null;
          setIsEditSourceLoading(false);
        }
      }
    },
    [t],
  );
  // 편집 탭을 떠나면 받던 원본과 아직 폼에 넣지 않은 원본을 버린다.
  // 남겨 두면 나중에 편집 탭을 열 때 이미 떠난 이미지가 원본 칸에 들어간다.
  const handleTabChange = (value: string) => {
    const tab = value as "generate" | "edit";
    setActiveTab(tab);
    if (tab === "edit") return;
    editSourceLoadRef.current?.abort();
    editSourceLoadRef.current = null;
    setIsEditSourceLoading(false);
    setPendingEditSource(null);
  };

  // 시작할 이미지를 받아 폼을 채운다. 채우면 비워서 한 번만 채운다.
  const { data: startImage, isError: isStartImageError } = useGetImageByIdQuery(
    startFrom?.imageId ?? 0,
  );
  useEffect(() => {
    if (startFrom === null) return;
    // 따라가는 작업이 있으면 끝난 뒤에 채운다. 그동안 폼은 그 작업의 요청 내용을 보여 줘야 결과 칸과 맞는다.
    if (storedJobId !== null || trackedJobId !== null) return;
    // 리믹스는 원래 모델을 고를 수 있는지 알아야 해서 모델 설정을 기다린다. 받지 못했으면 모델만 빼고 채운다.
    if (startFrom.kind === "remix" && !creditSettings && !creditSettingsError) {
      return;
    }
    if (startImage === undefined && !isStartImageError) return;

    setStartFrom(null);
    // 새로고침하면 다시 채워 사용자가 고친 폼을 덮으므로 주소에서 뗀다.
    // Next 라우터는 history.replaceState를 받아 주소 상태를 맞춘다(다시 이동하지 않는다).
    const url = new URL(window.location.href);
    url.searchParams.delete(REMIX_QUERY_PARAM);
    url.searchParams.delete(EDIT_QUERY_PARAM);
    window.history.replaceState(null, "", url);

    if (startFrom.kind === "edit") {
      if (!startImage || !canEditImage(startImage)) {
        toast.error(t("toast.editSourceFailed"), {
          description: t("toast.editSourceFailedDescription"),
        });
        return;
      }
      void startEditFrom(startImage.imageUrl);
      return;
    }

    const form = startImage
      ? resolveRemixForm(startImage, isCreditModelEnabled)
      : null;
    if (!startImage || !form) {
      toast.error(t("toast.remixUnavailable"), {
        description: t("toast.remixUnavailableDescription"),
      });
      return;
    }
    setActiveTab("generate");
    setPrompt(form.prompt);
    setRatio(form.ratio);
    setSelectedCategories(form.categorySlugs);
    if (form.model) setManualModel(form.model);
    toast.success(
      t("toast.remixLoaded"),
      form.model
        ? undefined
        : {
            description: t("toast.remixModelUnavailable", {
              model:
                MODEL_CREDIT_SETTINGS[startImage.model as Model]?.label ??
                startImage.model,
            }),
          },
    );
  }, [
    startFrom,
    storedJobId,
    trackedJobId,
    creditSettings,
    creditSettingsError,
    startImage,
    isStartImageError,
    startEditFrom,
    isCreditModelEnabled,
    t,
  ]);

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
        toast.info(t("toast.queuedOffline"), {
          description: t("toast.queuedOfflineDescription"),
        });
      } else {
        trackJob(job.id);
      }
      // 로컬 모델은 오래 걸려 화면을 떠나기 쉬우니, 접수한 지금 웹 푸시를 켤지 묻는다(조건은 훅이 판정).
      // 대기열 안내보다 뒤에 띄워 버튼이 있는 토스트가 맨 앞에 오게 한다.
      offerPushPrompt(job);
    } catch (error: unknown) {
      // 서버가 보낸 오류 메시지는 그대로 보이고, 없을 때만 화면 언어의 기본 문구를 쓴다.
      toast.error((error as Error)?.message || t("toast.enqueueFailed"));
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
      // 실패 사유(trackedJob.error)는 서버가 남긴 값이라 번역하지 않는다.
      toast.error(
        trackedJob.error ??
          (mode === "edit" ? t("toast.editFailed") : t("toast.generateFailed")),
        {
          description: t("toast.refunded", {
            credits: trackedJob.creditCost,
          }),
        },
      );
      queryClient.invalidateQueries({ queryKey: ["credit"] });
    } else if (trackedJob.status === "PENDING" && trackedJob.waitingForServer) {
      trackJob(null);
      toast.info(t("toast.queuedMidway"), {
        description: t("toast.queuedMidwayDescription"),
      });
    }
    // 끝난 작업은 바로 추적을 풀므로 폴링으로 다시 불려도 결과를 한 번만 보여준다.
  }, [trackedJob, showResult, queryClient, trackJob, t]);

  // 실행 중 진행 문장(progress)은 서버가 보내는 값이라 번역하지 않는다.
  const trackedJobMessage = trackedJobId
    ? trackedJob?.status === "RUNNING"
      ? trackedJob.progress
      : trackedJob?.position
        ? t("page.tracking.waitingInQueue", { count: trackedJob.position })
        : t("page.tracking.startingSoon")
    : null;

  const handleGenerate = async () => {
    if (isSuggestingCategories) return;

    if (!prompt.trim()) {
      toast.error(t("toast.promptRequired"), {
        description: t("toast.promptRequiredDescription"),
      });
      return;
    }

    if (isCreditSettingsLoading || creditSettingsError || !creditSettings) {
      toast.error(t("toast.settingsUnavailable"), {
        description: t("toast.settingsUnavailableDescription"),
      });
      return;
    }

    if (!isSelectedModelAvailable) {
      toast.error(
        isSelectedModelEnabled
          ? t("toast.modelUnavailable")
          : t("toast.modelDisabled"),
        {
          description: isSelectedModelEnabled
            ? t("toast.modelUnavailableDescription")
            : t("toast.modelDisabledDescription"),
        },
      );
      return;
    }

    // 크레딧 체크
    if (credit && credit < 1) {
      toast.error(t("toast.noCredit"), {
        description: t("toast.noCreditDescription"),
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
      ? t("page.hint.noCredit")
      : !isModelStatusLoading && creditSettings && !isSelectedModelAvailable
        ? t("page.hint.modelUnavailable")
        : isSelectedModelOffline
          ? t("page.hint.serverOffline")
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
      ? t("canvas.editing")
      : t("canvas.generating")
    : imageUrl
      ? resultMode === "edit"
        ? t("canvas.editedImage")
        : t("canvas.generatedImage")
      : t("canvas.preview");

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
                {t("page.title")}
              </h1>
              <p className="truncate text-xs text-muted-foreground">
                {t("page.subtitle")}
              </p>
            </div>
            {/* 두 칩은 너비·높이를 맞춰 한 덩어리로 보이게 한다(긴 쪽 너비에 맞춰 늘린다). */}
            <div className="flex shrink-0 flex-col items-stretch gap-1.5">
              <CreditDisplay
                credit={credit ?? 0}
                isLoading={isCreditLoading}
                className="h-8 justify-center"
              />
              <AttendanceChip className="h-8 justify-center" />
            </div>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className="flex min-h-0 flex-1 flex-col gap-0"
          >
            <div className="px-5 pt-4">
              <TabsList aria-label={t("page.tabsLabel")} className="w-full">
                <TabsTrigger value="generate" disabled={isPending}>
                  {t("page.tabGenerate")}
                </TabsTrigger>
                <TabsTrigger value="edit" disabled={isPending}>
                  {t("page.tabEdit")}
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
                    {t("page.promptLabel")}
                  </label>
                  <Textarea
                    id="generate-prompt"
                    placeholder={t("page.promptPlaceholder")}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    size="xl"
                    className="resize-none"
                    disabled={isPending}
                  />
                  <PromptEnhanceSwitch
                    id="generate-enhance-prompt"
                    checked={enhancePrompt}
                    onCheckedChange={handleEnhancePromptChange}
                    allowed={isEnhanceAllowed}
                    disabled={isPending}
                    description={t("page.enhanceDescription")}
                  />
                  <RecommendPrompt
                    ref={recommendPromptRef}
                    setPrompt={handleClickRecommendPrompt}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-subtitle">
                    {t("page.modelLabel")}
                  </p>
                  <ModelSelect
                    model={model}
                    setModel={handleModelChange}
                    isModelHealthy={isModelHealthy}
                    isHealthLoading={isLocalHealthLoading}
                  />
                </div>

                {/* 비율 선택 */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-subtitle">
                    {t("page.ratioLabel")}
                  </p>
                  <SegmentedControl
                    aria-label={t("page.ratioLabel")}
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
                  size="lg"
                  className="w-full"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("page.generating")}
                    </>
                  ) : (
                    <>
                      {isSelectedModelOffline ? (
                        <Clock className="h-4 w-4" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      {isSelectedModelOffline
                        ? t("page.addToQueue")
                        : t("page.generateButton")}
                      {selectedCreditCost !== undefined && (
                        <span className="text-sm font-normal opacity-80">
                          · {t("page.creditCost", { cost: selectedCreditCost })}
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
                model={editModel}
                onModelChange={setEditModel}
                isModelHealthy={isModelHealthy}
                isHealthLoading={isLocalHealthLoading}
                isAvailable={isCreditModelEnabled(editModel)}
                // 클라우드 모델은 AI 서버와 상관없이 바로 편집하므로 대기열 안내를 띄우지 않는다.
                isOffline={
                  isLocalModel(editModel) &&
                  !isLocalHealthLoading &&
                  !isModelHealthy(editModel)
                }
                creditCost={editCreditCost}
                onSubmit={handleImageEdit}
                enhancePrompt={enhancePrompt}
                onEnhancePromptChange={handleEnhancePromptChange}
                enhanceAllowed={isEnhanceAllowed}
                onSourceAspectChange={setEditSourceAspect}
                pendingSource={pendingEditSource}
                onPendingSourceTaken={clearPendingEditSource}
                isSourceLoading={isEditSourceLoading}
              />
            </TabsContent>
          </Tabs>
        </aside>

        {/* 결과 캔버스 */}
        <section
          ref={resultImageRef}
          aria-label={t("canvas.resultLabel")}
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
                      ? t("canvas.originalRatio")
                      : displayRatio}
                </span>
              )}
            </div>

            {imageUrl && !isPending && (
              // 크게 보기는 이미지를 누르면 되므로 버튼을 따로 두지 않고, 다운로드는 아이콘만 둔다.
              // 좁은 화면에서는 이 묶음이 통째로 제목 아래 줄로 내려가고, 묶음 안에서는 줄을 나누지 않는다.
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  size="icon-sm"
                  variant="outline"
                  onClick={() => downloadImage(imageUrl)}
                  aria-label={t("canvas.download")}
                  title={t("canvas.download")}
                >
                  <Download className="h-4 w-4" />
                </Button>
                {/* 방금 만든 결과를 편집 원본으로 넣어 바로 고친다. 편집 결과도 이어서 편집할 수 있다. */}
                {canEditImage({ imageUrl }) && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isEditSourceLoading}
                    onClick={() => void startEditFrom(imageUrl)}
                  >
                    <Pencil className="h-4 w-4" />
                    {t("canvas.edit")}
                  </Button>
                )}
                {imageId && (
                  <Button size="sm" asChild>
                    <Link href={`/image/${imageId}`}>
                      <Eye className="h-4 w-4" />
                      {t("canvas.viewPost")}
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
                aria-label={t("canvas.zoom")}
                className={cn(
                  "relative cursor-zoom-in overflow-hidden rounded-2xl bg-background shadow-xl shadow-black/10 ring-1 ring-border animate-in fade-in zoom-in-95 duration-500",
                  frameClass,
                )}
                style={frameStyle}
              >
                <Image
                  src={imageUrl}
                  alt={
                    resultMode === "edit"
                      ? t("canvas.editedImage")
                      : t("canvas.generatedImage")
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
                      ? t("canvas.emptyEdit")
                      : t("canvas.emptyGenerate")}
                  </p>
                  {activeTab === "generate" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("canvas.ratioHint", { ratio })}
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
          alt={t("canvas.fullscreenAlt")}
          ratio={displayRatio}
        />
      )}
    </Layout.Content>
  );
}
