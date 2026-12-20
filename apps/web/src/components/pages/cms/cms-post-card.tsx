'use client';

import { Badge } from '@repo/ui';
import Link from 'next/link';

import { CohortBadge } from '@/components/ui';
import { usePrefetchCmsPost } from '@/hooks/cms';
import { CMS_POST_PAGES } from '@/lib/constants';
import type { CmsPostCard as CmsPostCardData } from '@/lib/schema/cms';
import { formatDate } from '@/lib/utils/date';

import { CmsPostThumbnail } from './cms-post-thumbnail';

/** 후기·뉴스 목록과 메인 홈 후기가 같이 쓰는 카드 (09번 "카드 뱃지") */
export const CmsPostCard = ({ post }: { post: CmsPostCardData }) => {
  const prefetchPost = usePrefetchCmsPost();

  return (
    <li>
      <Link
        href={`${CMS_POST_PAGES[post.type].path}/${post.id}`}
        onMouseEnter={() => prefetchPost(post.id)}
        onFocus={() => prefetchPost(post.id)}
        className="flex h-full min-h-291 flex-col overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface hover:border-border-brand"
      >
        <div className="relative">
          <CmsPostThumbnail url={post.thumbnailUrl} className="h-150 w-full" />
          <div className="absolute top-12 left-12 flex">
            {post.cohortBadge && <CohortBadge badge={post.cohortBadge} />}
            {post.isNew && <Badge tone="brand">NEW</Badge>}
          </div>
        </div>
        <div className="flex flex-1 flex-col p-16">
          <p className="line-clamp-3 text-15 leading-[22px] font-bold wrap-break-word break-keep text-text-primary md:line-clamp-2">
            {post.title}
          </p>
          <time
            dateTime={post.publishedAt}
            className="mt-auto pt-8 text-13 leading-[20px] text-text-secondary"
          >
            {formatDate(post.publishedAt)}
          </time>
        </div>
      </Link>
    </li>
  );
};
