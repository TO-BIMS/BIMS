import { mockApiInstance } from '@/api/core';
import type { Comment } from '@/types';

import type { MockComment } from './mock-types';
import { COMMENTS_RESOURCE } from './resources';
import { toComment } from './to-comment';

export const updateComment = async (commentId: string, content: string): Promise<Comment> => {
  const payload: Pick<MockComment, 'content' | 'updatedAt'> = {
    content,
    updatedAt: new Date().toISOString(),
  };
  const { data } = await mockApiInstance.put<MockComment>(
    `${COMMENTS_RESOURCE}/${encodeURIComponent(commentId)}`,
    payload,
  );
  return toComment(data);
};
