import type { PostIdResponse, UpdatePostRequest } from '@/lib/schema/board';
import { mockApiInstance } from '@/mocks/core';

import type { MockPost } from './mock-types';
import { POSTS_RESOURCE } from './resources';

/** PATCH /api/board/posts/[id] → { id } */
export const updateMockPost = async (
  postId: string,
  request: UpdatePostRequest,
): Promise<PostIdResponse> => {
  // 예전 images[]는 본문 HTML에 합쳐 표시·수정했으므로 []로 비운다.
  // SPEC: 10 R2(12번) 전이라 imageKeys는 저장하지 않는다.
  const payload: Pick<MockPost, 'title' | 'content' | 'images' | 'updatedAt'> = {
    title: request.title,
    content: request.contentHtml,
    images: [],
    updatedAt: new Date().toISOString(),
  };
  const { data } = await mockApiInstance.put<MockPost>(
    `${POSTS_RESOURCE}/${encodeURIComponent(postId)}`,
    payload,
  );
  return { id: String(data.id) };
};
