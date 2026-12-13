import { FetchUtil } from "@/lib/Fetch.util";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LlmSettings } from "@/lib/services/admin/llmSettingsService";
import type { PromptEnhancementSettings } from "@/app/api/prompt-enhancement/route";

export const useGetLlmSettingsQuery = () => {
  return useQuery<LlmSettings>({
    queryKey: ["admin", "llmSettings"],
    queryFn: async (): Promise<LlmSettings> => {
      const response = await FetchUtil.get("/api/admin/llm-settings");
      return response as LlmSettings;
    },
  });
};

export const useUpdateLlmSettingsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<LlmSettings>): Promise<LlmSettings> => {
      const response = await FetchUtil.patch("/api/admin/llm-settings", data);
      return response as LlmSettings;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "llmSettings"] });
      queryClient.invalidateQueries({ queryKey: ["promptEnhancement"] });
    },
  });
};

/** 공개 API. 관리자가 프롬프트 보정을 꺼 두었으면 생성·편집 폼의 보정 체크박스를 잠근다. */
export const useGetPromptEnhancementQuery = () => {
  return useQuery<PromptEnhancementSettings>({
    queryKey: ["promptEnhancement"],
    queryFn: async (): Promise<PromptEnhancementSettings> => {
      const response = await FetchUtil.get("/api/prompt-enhancement");
      return response as PromptEnhancementSettings;
    },
  });
};
