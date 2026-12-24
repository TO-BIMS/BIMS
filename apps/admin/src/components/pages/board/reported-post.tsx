import { ErrorState } from '@/components/ui';
import { usePost } from '@/hooks/board';

import { PostContent } from './post-content';

type ReportedPostProps = { postId: string; commentId?: string };

/** 신고 검토 페이지 하단의 글과 댓글 */
export const ReportedPost = ({ postId, commentId }: ReportedPostProps) => {
  const { data: post, isPending, isLoadingError, error, refetch } = usePost(postId);

  if (isPending) return <p className="text-15 text-text-secondary">게시글을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return <PostContent post={post} commentId={commentId} />;
};
