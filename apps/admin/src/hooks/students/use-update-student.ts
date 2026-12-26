import { useMutation } from '@tanstack/react-query';

import { updateStudent } from '@/api/students';
import type { UpdateStudentRequest } from '@/lib/schema/students';

import { useRefreshStudent } from './use-refresh-student';

export const useUpdateStudent = (id: string) => {
  const refresh = useRefreshStudent();

  // 그사이 다른 관리자가 바꿔 실패해도 최신 상태를 보여 준다
  return useMutation({
    mutationFn: (body: UpdateStudentRequest) => updateStudent(id, body),
    onSettled: refresh,
  });
};
