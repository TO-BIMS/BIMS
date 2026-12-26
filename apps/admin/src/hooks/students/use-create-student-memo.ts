import { useMutation } from '@tanstack/react-query';

import { createStudentMemo } from '@/api/students';
import type { CreateStudentMemoRequest } from '@/lib/schema/students';

import { useRefreshStudent } from './use-refresh-student';

export const useCreateStudentMemo = (id: string) => {
  const refresh = useRefreshStudent();

  // 그사이 다른 관리자가 바꿔 실패해도 최신 상태를 보여 준다
  return useMutation({
    mutationFn: (body: CreateStudentMemoRequest) => createStudentMemo(id, body),
    onSettled: refresh,
  });
};
