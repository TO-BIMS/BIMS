import type { Post } from '@/types';

import type { MockPost } from './mock-types';
import { toAuthor } from './to-author';
import { toContentHtml } from './to-content-html';
import { toIsoDate } from './to-iso-date';

export const toPost = (raw: MockPost): Post => ({
  id: String(raw.id),
  title: raw.title,
  contentHtml: toContentHtml(raw.content ?? '', raw.images),
  author: toAuthor(raw),
  isHidden: Boolean(raw.isHidden),
  commentCount: Number(raw.commentCount) || 0,
  createdAt: toIsoDate(raw.createdAt),
  updatedAt: toIsoDate(raw.updatedAt ?? raw.createdAt),
});
