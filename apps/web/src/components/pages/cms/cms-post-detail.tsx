'use client';

import type { CmsPostType } from '@repo/db/constants';
import { Badge, buttonVariants, cn, richTextContentClass } from '@repo/ui';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { isNotFoundError } from '@/api/core';
import { BackLink, CohortBadge, ErrorState } from '@/components/ui';
import { useCmsPost } from '@/hooks/cms';
import { CMS_POST_PAGES } from '@/lib/constants';
import { formatDate } from '@/lib/utils/date';

import { CmsPostLoading } from './cms-post-loading';
import { CmsPostThumbnail } from './cms-post-thumbnail';

// 공용 본문 클래스는 게시판·에디터도 써서 시안 수치는 여기서만 덧붙인다.
// [&>...] 선택자는 공용 클래스의 [&_p]·[&_h2]보다 우선하고, 목록 안 문단(li p)은 건드리지 않는다
const contentClass = cn(
  richTextContentClass,
  'mt-24 text-17 leading-[1.85] md:mt-32',
  '[&>p+p]:mt-20 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
  '[&_h2]:mt-32 [&_h2]:mb-16 [&_h2]:font-heading [&_h2]:text-22 [&_h2]:text-text-primary',
);

type CmsPostDetailProps = {
  type: CmsPostType;
  postId: string;
};

export const CmsPostDetail = ({ type, postId }: CmsPostDetailProps) => {
  // 목록 카드에서 미리 받아 두었으면 isPending 없이 바로 그린다
  const { data: post, isPending, isError, error, refetch } = useCmsPost(postId);
  const { path, label } = CMS_POST_PAGES[type];

  if (isPending) return <CmsPostLoading type={type} />;
  if (isError) {
    // 없거나 DRAFT·HIDDEN 글: 각 주소의 not-found.tsx를 보여 준다
    if (isNotFoundError(error)) notFound();
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }
  // 상세 API는 type을 거르지 않으므로 다른 종류의 글 id로 들어오면 없는 글로 본다
  if (post.type !== type) notFound();

  return (
    <div className="mx-auto w-full max-w-976">
      <BackLink href={path} />

      <article className="mt-24 rounded-xl border-1 border-border-default bg-bg-surface px-28 py-24 md:px-56 md:py-48">
        <p className="mb-10 text-14 leading-[20px] font-bold text-text-link">{label}</p>
        <h1 className="font-ibm-plex text-25 leading-[33px] font-bold wrap-break-word break-keep text-text-primary md:text-34 md:leading-[44px]">
          {post.title}
        </h1>
        {/* SPEC: 09 "카드 뱃지" NEW는 목록·상세 모두 보인다(상세 시안에는 없지만 명세 우선) */}
        <div className="mt-8 flex min-h-24 items-center gap-8">
          {post.cohortBadge && <CohortBadge badge={post.cohortBadge} />}
          {post.isNew && <Badge tone="brand">NEW</Badge>}
          <time dateTime={post.publishedAt} className="text-14 leading-[18px] text-text-secondary">
            {formatDate(post.publishedAt)}
          </time>
        </div>

        {/* 후기는 이미지가 없으면 자리를 그리지 않고, 뉴스는 기본 이미지를 그린다 */}
        {(post.thumbnailUrl || type === 'NEWS') && (
          <CmsPostThumbnail
            url={post.thumbnailUrl}
            className={cn(
              'mt-20 w-full rounded-lg md:mt-32',
              type === 'NEWS' ? 'h-248 md:h-400' : 'h-281 md:h-440',
            )}
          />
        )}

        {/* 서버가 sanitize한 표시용 HTML(09번 MUST)이라 그대로 넣는다 */}
        <div className={contentClass} dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
      </article>

      <Link
        href={path}
        className={buttonVariants({ variant: 'outline', className: 'mt-16 md:mt-24' })}
      >
        목록으로
      </Link>
    </div>
  );
};
