import { mockApiInstance } from '@/api/core';
import type { Post, PostInput } from '@/types';

import type { MockPost } from './mock-types';
import { POSTS_RESOURCE } from './resources';
import { toPost } from './to-post';

export const updatePost = async (postId: string, input: PostInput): Promise<Post> => {
  // 예전 images[]는 본문 HTML에 합쳐 표시·수정했으므로 []로 비운다
  const payload: Pick<MockPost, 'title' | 'content' | 'images' | 'updatedAt'> = {
    title: input.title,
    content: input.contentHtml,
    images: [],
    updatedAt: new Date().toISOString(),
  };
  const { data } = await mockApiInstance.put<MockPost>(
    `${POSTS_RESOURCE}/${encodeURIComponent(postId)}`,
    payload,
  );
  return toPost(data);
};
