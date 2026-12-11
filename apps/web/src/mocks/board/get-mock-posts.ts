import type { PostListItem } from '@/lib/schema/board';
import { mockApiInstance } from '@/mocks/core';

import { compareByCreatedAt } from './compare-by-created-at';
import { getMockCommentCounts } from './get-mock-comment-counts';
import type { MockPost } from './mock-types';
import { POSTS_RESOURCE } from './resources';
import { toPostListItem } from './to-post-list-item';

/**
 * 숨김 글을 뺀 전체 목록 (최신순). 쪽 나누기는 화면에서 한다.
 * SPEC: 10 MockAPI는 전체 개수를 주지 않아 전부 받는다. 실서버는 ?page=로 10개씩 Page<PostListItem>을 받는다.
 * 숨김 필터도 원래 서버 몫이다.
 * 댓글 수는 저장된 commentCount 대신 실제 댓글을 세어 넣는다(mocks/board/get-comment-counts.ts).
 */
export const getMockPosts = async (): Promise<PostListItem[]> => {
  const [{ data }, commentCounts] = await Promise.all([
    mockApiInstance.get<MockPost[]>(POSTS_RESOURCE, {
      params: { sortBy: 'createdAt', order: 'desc' },
    }),
    getMockCommentCounts(),
  ]);
  return data
    .filter((raw) => !raw.isHidden)
    .map(toPostListItem)
    .map((post) => ({ ...post, commentCount: commentCounts.get(post.id) ?? 0 }))
    .sort(compareByCreatedAt('desc'));
};
