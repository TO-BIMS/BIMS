import type { PostDetail } from '@/lib/schema/board';

import { isMockAuthorMine } from './is-mock-author-mine';
import type { MockPost } from './mock-types';
import { toContentHtml } from './to-content-html';
import { toPostListItem } from './to-post-list-item';

/**
 * 10번 `PostDetail`.
 * SPEC: 10 R2(12번) 전이라 이미지는 본문 data URL로 들어 있어 imageKeys는 항상 [].
 */
export const toPostDetail = (raw: MockPost, viewerId: string | null): PostDetail => ({
  ...toPostListItem(raw),
  contentHtml: toContentHtml(raw.content ?? '', raw.images),
  imageKeys: [],
  isMine: isMockAuthorMine(raw, viewerId),
});
