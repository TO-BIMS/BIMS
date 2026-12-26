import { cache } from 'react';

import 'server-only';

import { apiErrors, buildPageMeta } from '@repo/api';
import { CmsPost, connectDB, getCohortBadges, type CmsPostDoc } from '@repo/db';
import { isNewCmsPost } from '@repo/db/constants';
import { escapeRegex, getHtmlText } from '@repo/utils';
import type { z } from 'zod';

import type { CmsPostCard, CmsPostDetail, cmsPostListQuerySchema } from '@/lib/schema/cms';
import { publicUrl, toDisplayHtml } from '@/lib/storage';

// 게시한 글은 publishedAt이 항상 있다 (09번 "뉴스·인터뷰 상태")
type PublishedPost = CmsPostDoc & { _id: CmsPostDoc['authorId']; publishedAt: Date };
type ListQuery = z.infer<typeof cmsPostListQuerySchema>;

const EXCERPT_LENGTH = 100;
const BLOCK_END = /<\/(?:p|h2|h3|li|blockquote)>|<br\b[^>]*>/gi;

// SPEC: 09 PM 결정(2026-12-16) 문단 사이에 공백을 넣고 &amp; 같은 문자를 되돌린다
const toExcerpt = (html: string) => {
  const text = getHtmlText(html.replace(BLOCK_END, ' ')).replace(/\s+/g, ' ');
  // 이모지가 반으로 잘리지 않게 글자 단위로 자른다
  const chars = Array.from(text);
  return chars.length > EXCERPT_LENGTH
    ? `${chars.slice(0, EXCERPT_LENGTH).join('').trimEnd()}…`
    : text;
};

const toCard = (post: PublishedPost, badges: Map<string, string>): CmsPostCard => ({
  id: String(post._id),
  type: post.type,
  title: post.title,
  thumbnailUrl: post.thumbnailKey ? publicUrl(post.thumbnailKey) : null,
  excerpt: toExcerpt(post.contentHtml),
  publishedAt: post.publishedAt.toISOString(),
  // SPEC: 09 PM 결정(2026-12-16) 인터뷰의 기수를 찾을 수 없으면 null
  cohortBadge: badges.get(String(post.cohortId)) ?? null,
  isNew: isNewCmsPost(post),
});

export const listCmsPosts = async ({ type, page, limit, q }: ListQuery) => {
  await connectDB();
  const filter = {
    type,
    status: 'PUBLISHED' as const,
    ...(q ? { title: { $regex: escapeRegex(q), $options: 'i' } } : {}),
  };
  const [posts, total] = await Promise.all([
    CmsPost.find(filter)
      .sort({ publishedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<PublishedPost[]>(),
    CmsPost.countDocuments(filter),
  ]);
  const badges = await getCohortBadges(posts.map((post) => post.cohortId));
  return {
    data: posts.map((post) => toCard(post, badges)),
    page: buildPageMeta({ page, limit, total }),
  };
};

// generateMetadata와 page가 함께 불러도 한 요청에서 DB를 한 번만 읽는다
export const getCmsPostDetail = cache(async (id: string): Promise<CmsPostDetail> => {
  await connectDB();
  const post = await CmsPost.findOne({ _id: id, status: 'PUBLISHED' }).lean<PublishedPost>();
  if (!post) throw apiErrors.notFound();
  const badges = await getCohortBadges([post.cohortId]);
  return { ...toCard(post, badges), contentHtml: toDisplayHtml(post.contentHtml) };
});
