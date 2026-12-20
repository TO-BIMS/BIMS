'use client';

import { FieldError } from '@repo/ui';
import { useState } from 'react';

import { ErrorState } from '@/components/ui';
import { useCurrentUser } from '@/hooks/auth';
import { useComments, useDeleteComment, useReportComment } from '@/hooks/board';

import { CommentForm } from './comment-form';
import { CommentItem } from './comment-item';
import { ConfirmDialog } from './confirm-dialog';
import { LoadingState } from './loading-state';
import { LoginPrompt } from './login-prompt';
import { LoginRequiredDialog } from './login-required-dialog';
import { ReportModal } from './report-modal';

export const CommentSection = ({ postId }: { postId: string }) => {
  const { canWrite, isLoggedIn, isBanned, isPending: isUserPending } = useCurrentUser();
  const { data: comments, isPending, isError, error, refetch } = useComments(postId);
  const deleteComment = useDeleteComment(postId);
  // 확인창에서 삭제를 누를 댓글(null이면 창이 닫힌 상태)
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const reportComment = useReportComment();
  // 신고 모달을 연 댓글(null이면 닫힌 상태)
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [isLoginNoticeOpen, setIsLoginNoticeOpen] = useState(false);

  const handleReport = (commentId: string) => {
    if (isLoggedIn) setReportTargetId(commentId);
    else setIsLoginNoticeOpen(true);
  };

  // 응답을 기다린 뒤 창을 닫는다. 실패 문구는 아래 deleteComment.isError가 보여 준다
  const handleDelete = async () => {
    if (!deleteTargetId || deleteComment.isPending) return;
    try {
      await deleteComment.mutateAsync(deleteTargetId);
    } catch {
      // 실패해도 창은 닫고 목록 아래 문구로 알린다
    } finally {
      setDeleteTargetId(null);
    }
  };

  const renderComments = () => {
    if (isPending) return <LoadingState message="댓글을 불러오는 중입니다…" />;
    if (isError) {
      return <ErrorState message={error.message} onRetry={() => refetch()} />;
    }
    if (comments.length === 0) {
      return (
        <p className="border-t-1 border-border-divider py-24 text-center text-14 leading-[20px] text-text-secondary">
          아직 댓글이 없습니다.
        </p>
      );
    }
    return (
      <ul className="mt-4">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            postId={postId}
            comment={comment}
            canManage={canWrite && comment.isMine}
            canReport={!comment.isMine && !isBanned}
            onReport={() => handleReport(comment.id)}
            isDeleting={deleteComment.isPending && deleteComment.variables === comment.id}
            onDelete={() => setDeleteTargetId(comment.id)}
          />
        ))}
      </ul>
    );
  };

  return (
    <section
      aria-labelledby="comments-heading"
      className="mt-16 rounded-[20px] border-1 border-border-default bg-bg-surface p-24 md:mt-24 md:px-48 md:pt-34 md:pb-32"
    >
      <h2
        id="comments-heading"
        className="flex items-center gap-4 font-ibm-plex text-20 leading-[30px] font-bold text-text-primary"
      >
        댓글
        {comments && <span className="text-text-link tabular-nums">{comments.length}</span>}
      </h2>

      {renderComments()}

      {deleteComment.isError && (
        <div className="mt-8">
          <FieldError message="댓글을 삭제하지 못했습니다." />
        </div>
      )}

      {/* 활성: 목록 아래 입력창 / 밴: 입력창 숨김(상단 배너로 안내) / 비로그인: 입력창 자리에 로그인 안내(WEB-08) */}
      {canWrite && (
        <div className="mt-20">
          <CommentForm postId={postId} />
        </div>
      )}
      {/* 로그인 정보를 받기 전에는 isLoggedIn이 false라, 로그인한 사람에게 안내가 잠깐 보이지 않게 기다린다 */}
      {!isUserPending && !isLoggedIn && (
        <div className="mt-20">
          <LoginPrompt
            message="로그인 후 댓글을 작성할 수 있습니다"
            returnTo={`/board/${postId}`}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={deleteTargetId !== null}
        message="댓글을 삭제할까요?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTargetId(null)}
      />

      {reportTargetId && (
        <ReportModal
          onClose={() => setReportTargetId(null)}
          onSubmit={(request) => reportComment.mutateAsync({ commentId: reportTargetId, request })}
        />
      )}
      <LoginRequiredDialog
        isOpen={isLoginNoticeOpen}
        onClose={() => setIsLoginNoticeOpen(false)}
        message="로그인 후 신고할 수 있습니다"
        returnTo={`/board/${postId}`}
      />
    </section>
  );
};
