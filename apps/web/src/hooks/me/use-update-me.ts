import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateMe } from '@/api/me';
import { commentKeys, meKeys, postKeys } from '@/lib/query/query-key';
import type { Me } from '@/lib/schema/me';
import { clearExpiredMe } from '@/lib/utils/auth';

export const useUpdateMe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMe,
    onSuccess: (me) => {
      const previous = queryClient.getQueryData<Me | null>(meKeys.all);
      queryClient.setQueryData<Me | null>(meKeys.all, me);
      if (previous?.nickname === me.nickname && previous.image === me.image) return;
      // 글·댓글의 작성자 이름과 이미지를 다음에 열 때 다시 불러온다
      void queryClient.invalidateQueries({ queryKey: postKeys.all });
      void queryClient.invalidateQueries({ queryKey: commentKeys.all });
    },
    onError: (error) => clearExpiredMe(queryClient, error),
  });
};
