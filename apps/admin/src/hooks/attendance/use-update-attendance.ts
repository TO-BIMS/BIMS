import { useMutation } from '@tanstack/react-query';

import { updateAttendance } from '@/api/attendance';
import { useRefreshStudent } from '@/hooks/students';

export const useUpdateAttendance = () => {
  const refresh = useRefreshStudent();

  // 그사이 수강생이 하차해 409가 나도 최신 상태를 보여 준다
  return useMutation({ mutationFn: updateAttendance, onSettled: refresh });
};
