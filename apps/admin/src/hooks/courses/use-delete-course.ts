import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteCourse } from '@/api/courses';
import { courseKeys } from '@/lib/query/query-key';

export const useDeleteCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCourse,
    onSettled: () => queryClient.invalidateQueries({ queryKey: courseKeys.all }),
  });
};
