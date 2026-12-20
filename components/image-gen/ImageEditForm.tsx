"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  ClipboardPaste,
  Clock,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileInput } from "@/components/ui/file-input";
import { PlainButton } from "@/components/ui/plain-button";
import { Textarea } from "@/components/ui/textarea";
import {
  MaskCanvas,
  type MaskCanvasHandle,
} from "@/components/image-gen/MaskCanvas";
import {
  EDIT_MODELS,
  MAX_REFERENCE_IMAGES,
  isEditModel,
  isMaskEditModel,
  type EditModel,
} from "@/constants/model.constants";
import { ModelSelect } from "@/components/image-gen/ModelSelect";
import { PromptEnhanceSwitch } from "@/components/image-gen/PromptEnhanceSwitch";
import {
  EDIT_IMAGE_MAX_BYTES,
  EDIT_IMAGE_TYPES,
} from "@/constants/image.constants";
import type { Model } from "@/types/model.interfaces";
import { toast } from "sonner";

interface ImageEditFormProps {
  isPending: boolean;
  /** 편집 모델. 작업을 이어 따라갈 때 되살리려고 생성 페이지가 들고 있다. */
  model: EditModel;
  onModelChange: (model: EditModel) => void;
  isModelHealthy: (model: Model) => boolean;
  isHealthLoading: boolean;
  /** 관리자가 모델을 켜 두었는지 */
  isAvailable: boolean;
  /** AI 서버가 꺼져 있으면 대기열에 넣어 두고 켜질 때 편집한다. */
  isOffline?: boolean;
  creditCost?: number;
  onSubmit: (form: FormData) => Promise<void>;
  /** 프롬프트 보정. 생성 탭과 같은 값이라 생성 페이지가 들고 내려준다. */
  enhancePrompt: boolean;
  onEnhancePromptChange: (checked: boolean) => void;
  /** 관리자가 프롬프트 보정을 허용했는지. 끄면 스위치를 잠그고 보정 없이 보낸다. */
  enhanceAllowed: boolean;
  /**
   * 원본 이미지의 가로/세로 비율. 편집 결과는 원본 비율을 따르므로 결과 캔버스 틀을
   * 미리 원본 모양으로 그리는 데 쓴다. 원본이 없어지면(폼이 사라지면) null.
   * 렌더마다 바뀌지 않는 함수(setState 등)를 넘긴다.
   */
  onSourceAspectChange?: (aspect: number | null) => void;
  /**
   * 원본 칸에 넣을 이미지(갤러리 이미지 "편집하기", 생성 결과 "편집하기").
   * 이 폼은 편집 탭일 때만 있고 원본을 안에서 들고 있어서, 생성 페이지가 파일을 들고 있다가 내려준다.
   * 받으면 onPendingSourceTaken으로 알린다. 페이지가 비우지 않으면 탭을 오갈 때 새로 고른 원본을 덮는다.
   */
  pendingSource?: File | null;
  onPendingSourceTaken?: () => void;
  /** 원본으로 넣을 이미지를 받는 중이다. 원본 칸에 불러오는 중으로 보인다. */
  isSourceLoading?: boolean;
}

interface ReferenceImage {
  file: File;
  preview: string;
}

export function ImageEditForm({
  isPending,
  model,
  onModelChange,
  isModelHealthy,
  isHealthLoading,
  isAvailable,
  isOffline = false,
  creditCost,
  onSubmit,
  enhancePrompt,
  onEnhancePromptChange,
  enhanceAllowed,
  onSourceAspectChange,
  pendingSource = null,
  onPendingSourceTaken,
  isSourceLoading = false,
}: ImageEditFormProps) {
  const t = useTranslations("generate.edit");
  const [source, setSource] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [references, setReferences] = useState<ReferenceImage[]>([]);
  const [prompt, setPrompt] = useState("");
  const [maskEnabled, setMaskEnabled] = useState(false);
  const [hasMask, setHasMask] = useState(false);
  const maskRef = useRef<MaskCanvasHandle>(null);
  // 원본 비율 계산 차례. 마지막으로 고른 원본의 계산만 결과를 쓴다.
  const aspectRequestRef = useRef(0);
  const sourceInputRef = useRef<HTMLInputElement>(null);
  const referenceInputRef = useRef<HTMLInputElement>(null);
  // 마스크를 받지 않는 모델(Nano Banana)에서는 칠하기를 숨기고 요청에도 싣지 않는다.
  // 서버도 그 모델의 mask 필드를 거절하므로 켜진 상태가 남아도 보내지 않게 한 번 더 막는다.
  // 넘겨받은 원본을 받는 동안에도 잠근다. 이전 원본이 남아 있으면 새 원본이 들어오기 전에 그걸로 접수될 수 있다.
  const isLocked = isPending || isSourceLoading;
  const maskAvailable = isMaskEditModel(model);
  const isMasking = maskEnabled && maskAvailable;

  const handleModelChange = (next: Model) => {
    if (!isEditModel(next)) return;
    if (!isMaskEditModel(next)) {
      // 그려 둔 마스크를 버린다. 다시 마스크 모델로 돌아와도 예전 칠이 몰래 살아나지 않게 한다.
      maskRef.current?.clear();
      setMaskEnabled(false);
      setHasMask(false);
    }
    onModelChange(next);
  };

  const selectFile = useCallback(
    (file: File | undefined, isReference: boolean) => {
      if (!file) return;
      if (
        !EDIT_IMAGE_TYPES.includes(file.type) ||
        file.size > EDIT_IMAGE_MAX_BYTES
      ) {
        toast.error(t("invalidFile"));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (isReference) {
          setReferences((prev) =>
            prev.length >= MAX_REFERENCE_IMAGES
              ? prev
              : [...prev, { file, preview: String(reader.result) }],
          );
        } else {
          setSource(file);
          setSourcePreview(String(reader.result));
          setHasMask(false);
        }
      };
      reader.readAsDataURL(file);
      if (!isReference && onSourceAspectChange) {
        // 크기만 필요하므로 화면에 그리지 않고 디코드한다. 브라우저 표시와 같게 EXIF 회전을 반영한다.
        // 디코드가 늦게 끝나면 그사이 고른 다른 원본이나, 폼이 사라진 뒤(탭 전환)의 빈 틀을 옛 비율로 덮는다.
        // 마지막으로 고른 원본의 결과만 쓴다.
        const request = ++aspectRequestRef.current;
        const isLatest = () => request === aspectRequestRef.current;
        createImageBitmap(file)
          .then((bitmap) => {
            if (isLatest()) onSourceAspectChange(bitmap.width / bitmap.height);
            bitmap.close();
          })
          .catch(() => {
            if (isLatest()) onSourceAspectChange(null);
          });
      }
    },
    [t, onSourceAspectChange],
  );

  // 생성 페이지가 넘긴 이미지를 원본 칸에 넣는다. 파일 선택과 같은 길이라 미리보기·비율·칠하기 초기화가 같다.
  useEffect(() => {
    if (!pendingSource) return;
    selectFile(pendingSource, false);
    onPendingSourceTaken?.();
  }, [pendingSource, selectFile, onPendingSourceTaken]);

  // 탭을 바꾸면 이 폼이 사라지고 원본도 같이 사라지므로, 틀도 원본 모양을 놓게 한다.
  // 아직 끝나지 않은 비율 계산은 무효로 해서 사라진 뒤에 옛 비율을 다시 넣지 않게 한다.
  useEffect(() => {
    const requests = aspectRequestRef;
    return () => {
      requests.current += 1;
      onSourceAspectChange?.(null);
    };
  }, [onSourceAspectChange]);

  const pasteFromClipboard = async (isReference: boolean) => {
    if (isReference && references.length >= MAX_REFERENCE_IMAGES) {
      toast.error(t("maxReferences", { max: MAX_REFERENCE_IMAGES }));
      return;
    }
    if (!navigator.clipboard?.read) {
      toast.error(t("clipboardUnsupported"));
      return;
    }

    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((value) =>
          EDIT_IMAGE_TYPES.includes(value),
        );
        if (!type) continue;

        const blob = await item.getType(type);
        const extension = type === "image/jpeg" ? "jpg" : type.split("/")[1];
        selectFile(
          new File([blob], `clipboard-image.${extension}`, { type }),
          isReference,
        );
        return;
      }
      toast.error(t("clipboardNoImage"));
    } catch {
      toast.error(t("clipboardReadFailed"));
    }
  };

  const handleSubmit = async () => {
    if (!source || !prompt.trim()) return;
    // <image1>은 원본이므로 참고 이미지는 <image2>부터 번호가 붙는다.
    const missingSlot = [...prompt.matchAll(/<image(\d+)>/g)]
      .map((match) => Number(match[1]))
      .find((index) => index > references.length + 1);
    if (missingSlot !== undefined) {
      toast.error(
        t("missingReference", {
          tag: `<image${missingSlot}>`,
          count: missingSlot - 1,
        }),
      );
      return;
    }
    const form = new FormData();
    form.append("source", source);
    for (const item of references) form.append("reference", item.file);
    form.append("model", model);
    if (isMasking) {
      const mask = await maskRef.current?.exportMask();
      if (!mask) {
        toast.error(t("maskRequired"));
        return;
      }
      form.append("mask", mask);
    }
    form.append("prompt", prompt.trim());
    form.append("enhancePrompt", String(enhancePrompt && enhanceAllowed));
    await onSubmit(form);
  };

  /** 여러 장을 한 번에 고를 수 있게 하되, 읽기 완료 순서가 아니라 고른 순서대로 붙인다. */
  const selectReferenceFiles = async (files: File[]) => {
    for (const file of files) {
      if (references.length >= MAX_REFERENCE_IMAGES) break;
      if (
        !EDIT_IMAGE_TYPES.includes(file.type) ||
        file.size > EDIT_IMAGE_MAX_BYTES
      ) {
        toast.error(t("invalidFile"));
        continue;
      }
      const preview = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      }).catch(() => null);
      if (!preview) continue;
      setReferences((prev) =>
        prev.length >= MAX_REFERENCE_IMAGES
          ? prev
          : [...prev, { file, preview }],
      );
    }
  };

  const sectionLabel = (text: string, hint?: string) => (
    <span className="text-sm font-medium text-subtitle">
      {text}
      {hint && (
        <span className="ml-1.5 text-xs font-normal text-muted-foreground">
          {hint}
        </span>
      )}
    </span>
  );

  return (
    <>
      {/* 생성 패널 안에서 쓰인다: 데스크톱에서는 이 영역만 스크롤되고 제출 버튼은 아래에 고정된다 */}
      <div className="space-y-4 px-5 py-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        <section className="space-y-2">
          {sectionLabel(t("modelLabel"))}
          <ModelSelect
            model={model}
            setModel={handleModelChange}
            isModelHealthy={isModelHealthy}
            isHealthLoading={isHealthLoading}
            models={EDIT_MODELS}
            disabled={isLocked}
          />
        </section>

        {/* 원본 이미지 */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            {/* 참고 이미지가 있을 때만 번호가 의미 있다. 원본이 1번이라 참고 이미지는 2번부터다. */}
            {sectionLabel(
              t("sourceImage"),
              references.length > 0 ? "<image1>" : undefined,
            )}
            <div className="flex items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={isLocked}
                onClick={() => void pasteFromClipboard(false)}
              >
                <ClipboardPaste className="h-4 w-4" /> {t("paste")}
              </Button>
              {source && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={isLocked}
                  onClick={() => sourceInputRef.current?.click()}
                >
                  <ImagePlus className="h-4 w-4" /> {t("change")}
                </Button>
              )}
            </div>
          </div>

          {/* 원본을 올리면 미리보기와 칠하기를 같은 캔버스에서 해서, 칠하기를 켜도 이미지가 움직이지 않는다. */}
          {sourcePreview ? (
            <MaskCanvas
              ref={maskRef}
              src={sourcePreview}
              enabled={isMasking}
              maskAvailable={maskAvailable}
              onEnabledChange={(checked) => {
                setMaskEnabled(checked);
                if (!checked) setHasMask(false);
              }}
              onPick={() => sourceInputRef.current?.click()}
              disabled={isLocked}
              onPaintedChange={setHasMask}
            />
          ) : (
            <PlainButton
              disabled={isLocked}
              onClick={() => sourceInputRef.current?.click()}
              className="flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 py-8 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary-soft/40"
            >
              {isSourceLoading ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" />
                  {t("sourceLoading")}
                </>
              ) : (
                <>
                  <Upload className="h-6 w-6" />
                  {t("selectImage")}
                </>
              )}
            </PlainButton>
          )}
          <FileInput
            ref={sourceInputRef}
            accept={EDIT_IMAGE_TYPES.join(",")}
            disabled={isLocked}
            onFilesSelected={([file]) => selectFile(file, false)}
          />
        </section>

        {/* 참고 이미지 (선택, 최대 MAX_REFERENCE_IMAGES장) */}
        <section className="space-y-2">
          {references.length > 0 && (
            <>
              <div className="flex items-center justify-between gap-2">
                {sectionLabel(
                  t("referenceImages"),
                  `${references.length}/${MAX_REFERENCE_IMAGES}`,
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={isLocked}
                  onClick={() => void pasteFromClipboard(true)}
                >
                  <ClipboardPaste className="h-4 w-4" /> {t("paste")}
                </Button>
              </div>
              <ul className="space-y-1.5">
                {references.map((item, index) => (
                  <li
                    key={item.preview}
                    className="flex items-center gap-3 rounded-lg border border-border/70 p-2"
                  >
                    <Image
                      src={item.preview}
                      alt={t("referenceAlt", { index: index + 2 })}
                      width={96}
                      height={96}
                      unoptimized
                      className="h-12 w-12 shrink-0 rounded-md object-cover"
                    />
                    {/* 지시문에서 이 이미지를 가리킬 때 쓰는 이름. 썸네일로 구분되므로 파일 이름은 두지 않는다. */}
                    <p className="min-w-0 flex-1 font-mono text-xs text-subtitle">
                      {`<image${index + 2}>`}
                    </p>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={isLocked}
                      aria-label={t("removeReference", { index: index + 2 })}
                      onClick={() =>
                        setReferences((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
              <p className="break-keep text-xs text-muted-foreground">
                {t("referenceHint", { tag: "<image2>" })}
              </p>
            </>
          )}
          {references.length < MAX_REFERENCE_IMAGES && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLocked}
              onClick={() => referenceInputRef.current?.click()}
              className="w-full"
            >
              <Plus className="h-4 w-4" />
              {t("addReference")}
            </Button>
          )}
          <FileInput
            ref={referenceInputRef}
            accept={EDIT_IMAGE_TYPES.join(",")}
            multiple
            disabled={isLocked}
            onFilesSelected={(files) => void selectReferenceFiles(files)}
          />
        </section>

        {/* 편집 지시문 */}
        <section className="space-y-2">
          <label
            htmlFor="edit-prompt"
            className="block text-sm font-medium text-subtitle"
          >
            {t("instructionLabel")}
          </label>
          <Textarea
            id="edit-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={
              // 어느 언어로 적어도 된다. Qwen은 지시문을 영어로 바꿔 보내고, Nano Banana는 그대로 알아듣는다.
              isMasking
                ? t("placeholderMask")
                : references.length > 0
                  ? t("placeholderReference")
                  : t("placeholderDefault")
            }
            size="lg"
            className="resize-none"
            disabled={isLocked}
          />
          <PromptEnhanceSwitch
            id="edit-enhance-prompt"
            checked={enhancePrompt}
            onCheckedChange={onEnhancePromptChange}
            allowed={enhanceAllowed}
            disabled={isLocked}
            description={t("enhanceDescription")}
          />
        </section>
      </div>

      {/* 제출 - 마스크 캔버스가 길어도 버튼이 화면에 남도록 고정한다. */}
      <div className="sticky bottom-0 border-t border-border bg-card/95 px-5 py-4 backdrop-blur-sm lg:static">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={
            isLocked ||
            !isAvailable ||
            !source ||
            !prompt.trim() ||
            (isMasking && !hasMask)
          }
          size="lg"
          className="w-full"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("editing")}
            </>
          ) : (
            <>
              {isOffline ? (
                <Clock className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isOffline ? t("addToQueue") : t("editButton")}
              {creditCost !== undefined && (
                <span className="text-sm font-normal opacity-80">
                  · {t("creditCost", { cost: creditCost })}
                </span>
              )}
            </>
          )}
        </Button>
        {(!isAvailable || isOffline || (isMasking && !hasMask)) && (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {!isAvailable
              ? t("unavailable")
              : isMasking && !hasMask
                ? t("paintRequired")
                : t("offlineHint")}
          </p>
        )}
      </div>
    </>
  );
}
