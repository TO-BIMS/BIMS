'use client';

import { ErrorState } from '@/components/ui';
import { useCmsPost } from '@/hooks/cms';

import { CmsPostEditor } from './cms-post-editor';

export const CmsPostEditView = ({ postId }: { postId: string }) => {
  const { data: post, isPending, isLoadingError, error, refetch } = useCmsPost(postId);

  if (isPending) {
    return <p className="p-24 text-15 text-text-secondary">글을 불러오는 중입니다…</p>;
  }
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return <CmsPostEditor type={post.type} post={post} />;
};
