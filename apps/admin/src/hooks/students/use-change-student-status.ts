import { useMutation } from '@tanstack/react-query';

import { changeStudentStatus } from '@/api/students';
import type { ChangeStudentStatusRequest } from '@/lib/schema/students';

import { useRefreshStudent } from './use-refresh-student';

export const useChangeStudentStatus = (id: string) => {
  const refresh = useRefreshStudent();

  // 그사이 다른 관리자가 바꿔 실패해도 최신 상태를 보여 준다
  return useMutation({
    mutationFn: (body: ChangeStudentStatusRequest) => changeStudentStatus(id, body),
    onSettled: refresh,
  });
};
