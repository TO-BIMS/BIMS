'use client';

import { Button, buttonVariants, FieldError, useModal, type FormDrafts } from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { BackLink, ErrorState } from '@/components/ui';
import { useCurrentUser } from '@/hooks/auth';
import { useDeletePost, usePost, useReportPost } from '@/hooks/board';
import { isEdited } from '@/lib/utils/board';
import { formatDateTime } from '@/lib/utils/date';

import { AuthorAvatar } from './author-avatar';
import { AuthorLabel } from './author-label';
import { CommentSection } from './comment-section';
import { ConfirmDialog } from './confirm-dialog';
import { LoadingState } from './loading-state';
import { LoginRequiredDialog } from './login-required-dialog';
import { PostContent } from './post-content';
import { ReportModal } from './report-modal';

export const PostDetail = ({ postId }: { postId: string }) => {
  const router = useRouter();
  const { canWrite, isLoggedIn, isBanned, isPending: isUserPending } = useCurrentUser();
  const { data: post, isPending, isError, error, refetch } = usePost(postId);
  const deletePost = useDeletePost(postId);
  const reportPost = useReportPost(postId);

  // 응답을 기다린 뒤 창을 닫는다. 실패 문구는 아래 deletePost.isError가 보여 준다
  const handleDelete = async (close: () => void) => {
    if (deletePost.isPending) return;
    try {
      await deletePost.mutateAsync();
      router.push('/board');
    } catch {
      // 실패하면 상세에 남아 삭제 버튼 아래 문구로 알린다
    } finally {
      close();
    }
  };

  const deleteModal = useModal((close) => (
    <ConfirmDialog
      message="게시글을 삭제할까요?"
      isPending={deletePost.isPending}
      onConfirm={() => handleDelete(close)}
      onCancel={close}
    />
  ));
  const reportDrafts = useState<FormDrafts>({});
  const reportModal = useModal((close) => (
    <ReportModal
      drafts={reportDrafts}
      targetId={postId}
      onClose={close}
      onSubmit={(request) => reportPost.mutateAsync(request)}
    />
  ));
  const loginModal = useModal((close) => (
    <LoginRequiredDialog
      onClose={close}
      message="로그인 후 신고할 수 있습니다"
      returnTo={`/board/${postId}`}
    />
  ));

  if (isPending) return <LoadingState message="게시글을 불러오는 중입니다…" />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  // 수정·삭제는 작성자이면서 활성 회원일 때만 (docs/specs/10 "작성자(활성)")
  const canManage = canWrite && post.isMine;
  // 신고는 남의 글만. 밴 회원은 신고할 수 없어 버튼을 숨기고, 비로그인은 눌렀을 때 로그인 안내 (10번 "신고").
  // 로그인 정보를 받기 전에는 로그인한 사람도 비로그인으로 보여 기다린다
  const canReport = !isUserPending && !post.isMine && !isBanned;

  const handleReportClick = () => {
    if (isLoggedIn) reportModal.open();
    else loginModal.open();
  };

  return (
    // SPEC: Figma 상세 디자인의 본문 폭 976px
    <div className="mx-auto w-full max-w-976">
      <BackLink href="/board" />

      <article className="mt-24 rounded-[20px] border-1 border-border-default bg-bg-surface p-24 md:px-48 md:py-40">
        <div className="flex flex-col gap-16 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <h1 className="font-ibm-plex text-22 leading-[32px] font-bold wrap-break-word break-keep text-text-primary md:text-30 md:leading-[44px]">
              {post.title}
            </h1>
            <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6 text-14 leading-[18px]">
              <span className="inline-flex items-center gap-8">
                <AuthorAvatar author={post.author} />
                <AuthorLabel author={post.author} />
              </span>
              <time dateTime={post.createdAt} className="text-text-secondary">
                {formatDateTime(post.createdAt)}
              </time>
              {isEdited(post) && (
                <span className="text-text-muted">
                  <time dateTime={post.updatedAt}>{formatDateTime(post.updatedAt)}</time> 수정됨
                </span>
              )}
            </div>
          </div>
          {canManage && (
            <div className="flex shrink-0 gap-8">
              <Link
                href={`/board/${post.id}/edit`}
                className={buttonVariants({ variant: 'secondary' })}
              >
                수정
              </Link>
              <Button
                variant="dangerOutline"
                onClick={deleteModal.open}
                disabled={deletePost.isPending}
              >
                삭제
              </Button>
            </div>
          )}
          {canReport && (
            <Button variant="outline" onClick={handleReportClick} className="shrink-0 self-start">
              신고
            </Button>
          )}
        </div>
        {deletePost.isError && (
          <div className="mt-8">
            <FieldError message="게시글을 삭제하지 못했습니다." />
          </div>
        )}

        <hr className="mt-28 border-border-divider" />

        <div className="mt-32">
          <PostContent html={post.contentHtml} />
        </div>
      </article>

      <CommentSection postId={post.id} />

      {deleteModal.modal}
      {reportModal.modal}
      {loginModal.modal}
    </div>
  );
};
