'use client';

import { cn, richTextContentClass } from '@repo/ui';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { isNotFoundError } from '@/api/core';
import { ErrorState } from '@/components/ui';
import { useCmsPost } from '@/hooks/cms';
import { formatDate } from '@/lib/utils/date';

import { NewsLoading } from './news-loading';
import { NewsNewBadge } from './news-new-badge';
import { NewsThumbnail } from './news-thumbnail';

const backLinkClass =
  'inline-flex items-center gap-6 text-15 leading-[18px] font-bold text-text-link hover:underline';

export const NewsDetail = ({ postId }: { postId: string }) => {
  // 목록 카드에서 미리 받아 두었으면 isPending 없이 바로 그린다
  const { data: post, isPending, isError, error, refetch } = useCmsPost(postId);

  if (isPending) return <NewsLoading />;
  if (isError) {
    // 없거나 DRAFT·HIDDEN 글: app/news/[id]/not-found.tsx를 보여 준다
    if (isNotFoundError(error)) notFound();
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }
  // 상세 API는 type을 거르지 않으므로 인터뷰 id로 들어오면 없는 글로 본다
  if (post.type !== 'NEWS') notFound();

  return (
    <div className="mx-auto w-full max-w-976">
      <Link href="/news" className={backLinkClass}>
        <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-16" stroke="currentColor">
          <path strokeWidth={1.33} strokeLinecap="round" strokeLinejoin="round" d="M10 4 6 8l4 4" />
        </svg>
        목록으로
      </Link>

      <article className="mt-24 rounded-xl border-1 border-border-default bg-bg-surface p-20 md:px-48 md:py-40">
        <p className="mb-8 text-14 leading-[20px] font-bold text-text-link">NEWS</p>
        <h1 className="font-heading text-24 leading-[34px] font-bold wrap-break-word text-text-primary md:text-30 md:leading-[44px]">
          {post.title}
        </h1>
        {/* SPEC: 09 "카드 뱃지" NEW는 목록·상세 모두 보인다(상세 시안에는 없지만 명세 우선) */}
        <div className="mt-12 flex items-center gap-8">
          {post.isNew && <NewsNewBadge />}
          <time dateTime={post.publishedAt} className="text-14 leading-[18px] text-text-secondary">
            {formatDate(post.publishedAt)}
          </time>
        </div>

        {/* 시안: 썸네일 자리는 2:1 상자, 없으면 기본 이미지 */}
        <NewsThumbnail url={post.thumbnailUrl} className="mt-28 aspect-[2/1] w-full rounded-md" />

        {/* 서버가 sanitize한 표시용 HTML(09번 MUST)이라 그대로 넣는다 */}
        <div
          className={cn(richTextContentClass, 'mt-32 text-text-body')}
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </article>
    </div>
  );
};
