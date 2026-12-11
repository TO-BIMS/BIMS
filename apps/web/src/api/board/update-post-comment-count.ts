import { mockApiInstance } from '@/api/core';
import { POSTS_RESOURCE } from '@/mocks/board';

export const updatePostCommentCount = async (postId: string, commentCount: number) => {
  await mockApiInstance.put(`${POSTS_RESOURCE}/${encodeURIComponent(postId)}`, { commentCount });
};
