'use client';

import Link from 'next/link';

import { CohortBadge } from '@/components/ui';
import { usePrefetchCmsPost } from '@/hooks/cms';
import type { CmsPostCard } from '@/lib/schema/cms';
import { formatDate } from '@/lib/utils/date';

import { InterviewThumbnail } from './interview-thumbnail';

export const InterviewCard = ({ post }: { post: CmsPostCard }) => {
  const prefetchPost = usePrefetchCmsPost();

  return (
    <li>
      <Link
        href={`/interviews/${post.id}`}
        onMouseEnter={() => prefetchPost(post.id)}
        onFocus={() => prefetchPost(post.id)}
        className="flex h-full flex-col overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface hover:border-border-brand"
      >
        <InterviewThumbnail url={post.thumbnailUrl} className="aspect-[3/2] w-full" />
        <div className="flex flex-1 flex-col p-16">
          {post.cohortBadge && (
            <div className="mb-8">
              <CohortBadge badge={post.cohortBadge} />
            </div>
          )}
          <p className="line-clamp-2 text-16 leading-[24px] font-bold wrap-break-word text-text-primary">
            {post.title}
          </p>
          <time
            dateTime={post.publishedAt}
            className="mt-auto pt-8 text-14 leading-[20px] text-text-secondary"
          >
            {formatDate(post.publishedAt)}
          </time>
        </div>
      </Link>
    </li>
  );
};
