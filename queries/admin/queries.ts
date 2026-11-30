import { FetchUtil } from "@/lib/Fetch.util";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { UsersListResponse } from "@/types/user.interfaces";

export const useGetUsersQuery = (
  page: number = 1,
  limit: number = 20,
  search: string = "",
  sortBy: string = "",
  order: string = "",
) => {
  return useQuery<UsersListResponse>({
    queryKey: ["admin", "users", page, limit, search, sortBy, order],
    queryFn: async (): Promise<UsersListResponse> => {
      let url = `/api/admin/users?page=${page}&limit=${limit}`;
      if (search) url += `&search=${search}`;
      if (sortBy) url += `&sortBy=${sortBy}`;
      if (order) url += `&order=${order}`;

      const response = await FetchUtil.get(url);
      return response as UsersListResponse;
    },
    // 페이지·정렬·검색어가 바뀌는 동안 이전 목록을 그대로 보여 표가 접혔다 펴지지 않게 한다.
    placeholderData: keepPreviousData,
  });
};
