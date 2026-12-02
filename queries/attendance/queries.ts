import { useQuery } from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import type {
  AttendanceAdminResponse,
  AttendanceStatus,
} from "@/types/attendance.interfaces";

export const useAttendanceStatusQuery = ({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) => {
  return useQuery<AttendanceStatus>({
    queryKey: ["attendance"],
    queryFn: async (): Promise<AttendanceStatus> => {
      const response = await FetchUtil.get("/api/attendance");
      return response as AttendanceStatus;
    },
    enabled,
  });
};

export const useAdminAttendanceQuery = () => {
  return useQuery<AttendanceAdminResponse>({
    queryKey: ["admin", "attendance"],
    queryFn: async (): Promise<AttendanceAdminResponse> => {
      const response = await FetchUtil.get("/api/admin/attendance");
      return response as AttendanceAdminResponse;
    },
  });
};
