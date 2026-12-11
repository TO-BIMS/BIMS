import { mockApiInstance } from '@/mocks/core';

import { POSTS_RESOURCE } from './resources';

export const updateMockPostCommentCount = async (postId: string, commentCount: number) => {
  await mockApiInstance.put(`${POSTS_RESOURCE}/${encodeURIComponent(postId)}`, { commentCount });
};
