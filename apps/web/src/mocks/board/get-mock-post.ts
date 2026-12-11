import { ApiError } from '@/api/core';
import type { PostDetail } from '@/lib/schema/board';
import { mockApiInstance } from '@/mocks/core';

import { getMockViewerId } from './get-mock-viewer-id';
import type { MockPost } from './mock-types';
import { POSTS_RESOURCE } from './resources';
import { toPostDetail } from './to-post-detail';

/** GET /api/board/posts/[id]: 글 하나. 없거나 숨긴 글이면 404 ApiError */
export const getMockPost = async (postId: string): Promise<PostDetail> => {
  const { data } = await mockApiInstance.get<MockPost>(
    `${POSTS_RESOURCE}/${encodeURIComponent(postId)}`,
  );
  if (data.isHidden) {
    throw new ApiError(404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' });
  }
  return toPostDetail(data, getMockViewerId());
};
