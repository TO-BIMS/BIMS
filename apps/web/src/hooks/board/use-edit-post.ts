import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useCurrentUser } from '@/hooks/auth';
import { postKeys } from '@/lib/query/query-key';
import type { PostFormValues } from '@/lib/schema/board';
import { updateMockPost } from '@/mocks/board';

export const useEditPost = (postId: string) => {
  const queryClient = useQueryClient();
  const { canWrite } = useCurrentUser();

  return useMutation({
    mutationFn: (values: PostFormValues) => {
      if (!canWrite) throw new Error('글을 수정할 수 없는 상태입니다.');
      // SPEC: 10 R2(12번) 전이라 이미지는 본문 data URL로 들어 있어 imageKeys는 빈 배열
      return updateMockPost(postId, { ...values, imageKeys: [] });
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) }),
        queryClient.invalidateQueries({ queryKey: postKeys.list() }),
      ]),
  });
};
