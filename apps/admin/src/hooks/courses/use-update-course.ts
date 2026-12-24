import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateCourse } from '@/api/courses';
import { cohortKeys, courseKeys } from '@/lib/query/query-key';
import type { UpdateCourseRequest } from '@/lib/schema/courses';

export const useUpdateCourse = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCourseRequest) => updateCourse(id, request),
    // 목록을 기다리면 지워진 과정(404)의 행이 먼저 사라져 화면이 안내를 못 띄우므로 기다리지 않는다
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: courseKeys.all });
      // 기수 목록에도 과정 이름과 코드가 들어 있다
      void queryClient.invalidateQueries({ queryKey: cohortKeys.all });
    },
  });
};
