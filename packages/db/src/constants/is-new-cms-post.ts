import type { CmsPostType } from './enums';
import { NEWS_NEW_BADGE_DAYS } from './limits';

export type CmsPostNewState = { type: CmsPostType; publishedAt?: Date | null };

// SPEC: 09 PM 결정(2026-12-22) 기준은 처음 게시한 시각. 게시한 적 없는 뉴스는 true, 인터뷰는 항상 false
export const isNewCmsPost = (post: CmsPostNewState, now: Date = new Date()): boolean => {
  if (post.type !== 'NEWS') return false;
  if (!post.publishedAt) return true;
  return now.getTime() - post.publishedAt.getTime() < NEWS_NEW_BADGE_DAYS * 24 * 60 * 60 * 1000;
};
