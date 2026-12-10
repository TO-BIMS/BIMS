import { ApiError, mockApiInstance } from '@/api/core';
import type { Post } from '@/types';

import type { MockPost } from './mock-types';
import { POSTS_RESOURCE } from './resources';
import { toPost } from './to-post';

/** 글 하나. 없거나 숨긴 글이면 404 ApiError */
export const getPost = async (postId: string): Promise<Post> => {
  const { data } = await mockApiInstance.get<MockPost>(
    `${POSTS_RESOURCE}/${encodeURIComponent(postId)}`,
  );
  const post = toPost(data);
  if (post.isHidden) {
    throw new ApiError(404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' });
  }
  return post;
};
