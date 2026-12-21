'use client';

import type { CmsPostType } from '@repo/db/constants';
import { buttonVariants, CmsPostArticle } from '@repo/ui';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { isNotFoundError } from '@/api/core';
import { BackLink, ErrorState } from '@/components/ui';
import { useCmsPost } from '@/hooks/cms';
import { CMS_POST_PAGES } from '@/lib/constants';

import { CmsPostLoading } from './cms-post-loading';

type CmsPostDetailProps = {
  type: CmsPostType;
  postId: string;
};

export const CmsPostDetail = ({ type, postId }: CmsPostDetailProps) => {
  // 목록 카드에서 미리 받아 두었으면 isPending 없이 바로 그린다
  const { data: post, isPending, isError, error, refetch } = useCmsPost(postId);
  const { path } = CMS_POST_PAGES[type];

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

      {/* 서버가 sanitize한 표시용 HTML(09번 MUST)이라 그대로 넘긴다 */}
      <CmsPostArticle
        type={type}
        title={post.title}
        cohortBadge={post.cohortBadge}
        isNew={post.isNew}
        publishedAt={post.publishedAt}
        thumbnailUrl={post.thumbnailUrl}
        contentHtml={post.contentHtml}
      />

      <Link
        href={path}
        className={buttonVariants({ variant: 'outline', className: 'mt-16 md:mt-24' })}
      >
        목록으로
      </Link>
    </div>
  );
};
