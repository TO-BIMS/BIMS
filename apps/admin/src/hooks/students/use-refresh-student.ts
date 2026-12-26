import { useQueryClient } from '@tanstack/react-query';

import {
  attendanceKeys,
  cohortDetailKeys,
  dashboardKeys,
  studentKeys,
} from '@/lib/query/query-key';

/** 수강생이나 출결이 바뀌면 인원·출석률·미확인 건수가 나오는 화면을 모두 다시 불러온다 */
export const useRefreshStudent = () => {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: studentKeys.all }),
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      queryClient.invalidateQueries({ queryKey: cohortDetailKeys.all }),
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
    ]);
};
