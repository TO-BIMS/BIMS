'use client';

import { Badge } from '@repo/ui';
import Link from 'next/link';

import { useLatestCmsPosts } from '@/hooks/cms';
import { HOME_NEWS_COUNT } from '@/lib/constants';
import { formatDate } from '@/lib/utils/date';

import { HomeMoreLink } from './home-more-link';

/** WEB-01 NEWS 최신 6개. PC는 2열 목록 */
export const HomeNews = () => {
  const { data: posts = [] } = useLatestCmsPosts('NEWS', HOME_NEWS_COUNT);

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-20 md:px-32 md:py-34">
      <div className="flex items-center justify-between gap-16">
        <h2 className="text-22 leading-[32px] font-bold text-text-primary">NEWS</h2>
        <HomeMoreLink href="/news" />
      </div>
      <ul className="mt-16 grid grid-cols-1 md:grid-cols-2 md:gap-x-72">
        {posts.map((post) => (
          <li key={post.id} className="border-b-1 border-border-divider">
            <Link
              href={`/news/${post.id}`}
              className="flex items-center gap-12 py-16 hover:text-text-link"
            >
              {post.isNew && (
                <Badge tone="brand" size="sm">
                  NEW
                </Badge>
              )}
              <span className="min-w-0 flex-1 truncate text-15 leading-[22px] font-bold text-text-primary">
                {post.title}
              </span>
              <time
                dateTime={post.publishedAt}
                className="shrink-0 text-14 leading-[20px] text-text-secondary"
              >
                {formatDate(post.publishedAt)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
