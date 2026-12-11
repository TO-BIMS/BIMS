import { ApiError, mockApiInstance } from '@/api/core';
import type { PostDetail } from '@/lib/schema/board';
import { getMockViewerId, POSTS_RESOURCE, toPostDetail } from '@/mocks/board';
import type { MockPost } from '@/mocks/board';

/** GET /api/board/posts/[id]: 글 하나. 없거나 숨긴 글이면 404 ApiError */
export const getPost = async (postId: string): Promise<PostDetail> => {
  const { data } = await mockApiInstance.get<MockPost>(
    `${POSTS_RESOURCE}/${encodeURIComponent(postId)}`,
  );
  if (data.isHidden) {
    throw new ApiError(404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' });
  }
  return toPostDetail(data, getMockViewerId());
};
