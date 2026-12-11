import { mockApiInstance } from '@/api/core';
import { COMMENTS_RESOURCE } from '@/mocks/board';

export const deleteComment = async (commentId: string): Promise<void> => {
  await mockApiInstance.delete(`${COMMENTS_RESOURCE}/${encodeURIComponent(commentId)}`);
};
