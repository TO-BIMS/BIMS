import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createCourse } from '@/api/courses';
import { courseKeys } from '@/lib/query/query-key';

export const useCreateCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCourse,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: courseKeys.all }),
  });
};
