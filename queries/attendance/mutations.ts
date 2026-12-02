import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import type {
  AttendanceSettingsData,
  AttendanceStatus,
} from "@/types/attendance.interfaces";

export const useCheckInAttendanceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<AttendanceStatus> => {
      const response = await FetchUtil.post("/api/attendance", {});
      return response as AttendanceStatus;
    },
    onSuccess: (data) => {
      // 출석 칩이 바로 최신 상태를 반영하도록 캐시를 갱신한다.
      queryClient.setQueryData(["attendance"], data);

      if (data.claimedNow) {
        // 지급된 크레딧이 생성 페이지·프로필에 즉시 반영되도록 무효화한다.
        queryClient.invalidateQueries({ queryKey: ["credit"] });
        queryClient.invalidateQueries({ queryKey: ["userInfo"] });
      }
    },
  });
};

export const useUpdateAttendanceSettingsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: Partial<AttendanceSettingsData>,
    ): Promise<AttendanceSettingsData> => {
      const response = await FetchUtil.patch("/api/admin/attendance", data);
      return response as AttendanceSettingsData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
    },
  });
};
