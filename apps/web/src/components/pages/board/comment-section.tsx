'use client';

import { useCurrentUser } from '@/hooks/auth';
import { useComments, useDeleteComment } from '@/hooks/board';

import { CommentForm } from './comment-form';
import { CommentItem } from './comment-item';
import { ErrorState, LoadingState } from './status-message';

export const CommentSection = ({ postId }: { postId: string }) => {
  const { canWrite } = useCurrentUser();
  const { data: comments, isPending, isError, refetch } = useComments(postId);
  const deleteComment = useDeleteComment(postId);

  const handleDelete = (commentId: string) => {
    if (!window.confirm('댓글을 삭제할까요?')) return;
    deleteComment.mutate(commentId);
  };

  const renderComments = () => {
    if (isPending) return <LoadingState message="댓글을 불러오는 중입니다…" />;
    if (isError) {
      return <ErrorState message="댓글을 불러오지 못했습니다." onRetry={() => refetch()} />;
    }
    if (comments.length === 0) {
      return (
        <p className="py-24 text-center text-14 leading-[20px] text-neutral-500">
          아직 댓글이 없습니다.
        </p>
      );
    }
    return (
      <ul className="border-t-1 border-neutral-200">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            postId={postId}
            comment={comment}
            canManage={canWrite && comment.isMine}
            isDeleting={deleteComment.isPending && deleteComment.variables === comment.id}
            onDelete={() => handleDelete(comment.id)}
          />
        ))}
      </ul>
    );
  };

  return (
    <section aria-labelledby="comments-heading" className="mt-40">
      <h2
        id="comments-heading"
        className="mb-12 flex items-center gap-6 text-18 leading-[28px] font-semibold"
      >
        댓글
        {comments && <span className="text-blue-600 tabular-nums">{comments.length}</span>}
      </h2>

      {renderComments()}

      {deleteComment.isError && (
        <p role="alert" className="mt-8 text-14 leading-[20px] text-red-600">
          댓글을 삭제하지 못했습니다.
        </p>
      )}

      {/* 활성: 목록 아래 입력창 / 밴: 입력창 숨김(상단 배너로 안내) / 비로그인: 글 제목 위 로그인 안내(post-detail.tsx) */}
      {canWrite && (
        <div className="mt-20">
          <CommentForm postId={postId} />
        </div>
      )}
    </section>
  );
};
