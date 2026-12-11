import { mockApiInstance } from '@/mocks/core';

import { COMMENTS_RESOURCE } from './resources';

export const deleteMockComment = async (commentId: string): Promise<void> => {
  await mockApiInstance.delete(`${COMMENTS_RESOURCE}/${encodeURIComponent(commentId)}`);
};
