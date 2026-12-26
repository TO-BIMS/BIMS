import { useMutation } from '@tanstack/react-query';

import { unlinkStudent } from '@/api/students';

import { useRefreshStudent } from './use-refresh-student';

export const useUnlinkStudent = (id: string) => {
  const refresh = useRefreshStudent();

  // 그사이 다른 관리자가 바꿔 실패해도 최신 상태를 보여 준다
  return useMutation({ mutationFn: () => unlinkStudent(id), onSettled: refresh });
};
