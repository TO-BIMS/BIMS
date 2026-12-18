'use client';

import { useState } from 'react';

import { useEditComment } from '@/hooks/board';
import type { BoardComment } from '@/lib/schema/board';
import { isEdited } from '@/lib/utils/board';
import { formatDateTime } from '@/lib/utils/date';

import { AuthorAvatar } from './author-avatar';
import { AuthorLabel } from './author-label';
import { CommentEditForm } from './comment-edit-form';

type CommentItemProps = {
  postId: string;
  comment: BoardComment;
  /** 내 댓글이고 활성 회원일 때 (밴은 수정·삭제 불가, docs/specs/10) */
  canManage: boolean;
  /** 남의 댓글이고 밴이 아닐 때 신고 버튼을 보인다 (10번 "신고") */
  canReport: boolean;
  onReport: () => void;
  isDeleting: boolean;
  onDelete: () => void;
};

/** 댓글 하나. 왼쪽 아바타, 오른쪽 작성자·작성 시각과 본문, 끝에 수정·삭제. 수정을 누르면 본문 자리에 입력창이 열린다 */
export const CommentItem = ({
  postId,
  comment,
  canManage,
  canReport,
  onReport,
  isDeleting,
  onDelete,
}: CommentItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const editComment = useEditComment(postId);

  const handleSave = (content: string) => {
    if (content === comment.content) {
      setIsEditing(false);
      return;
    }
    editComment.mutate(
      { commentId: comment.id, content },
      { onSuccess: () => setIsEditing(false) },
    );
  };

  const handleCancel = () => {
    editComment.reset();
    setIsEditing(false);
  };

  return (
    <li className="flex gap-12 border-t-1 border-border-divider py-20">
      <AuthorAvatar author={comment.author} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-4 text-14 leading-[18px]">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
            <AuthorLabel author={comment.author} />
            <time dateTime={comment.createdAt} className="text-text-secondary">
              {formatDateTime(comment.createdAt)}
            </time>
            {isEdited(comment) && <span className="text-12 text-base-400">(수정됨)</span>}
          </div>
          {canManage && !isEditing && (
            <div className="flex shrink-0 gap-12 font-bold">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-text-link hover:underline"
              >
                수정
              </button>
              <button
                type="button"
                onClick={onDelete}
                disabled={isDeleting}
                className="text-text-secondary hover:underline disabled:opacity-50"
              >
                삭제
              </button>
            </div>
          )}
          {canReport && (
            <button
              type="button"
              onClick={onReport}
              className="shrink-0 font-bold text-text-secondary hover:underline"
            >
              신고
            </button>
          )}
        </div>
        {isEditing ? (
          <CommentEditForm
            commentId={comment.id}
            defaultContent={comment.content}
            isSaving={editComment.isPending}
            isError={editComment.isError}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        ) : (
          <p className="mt-8 text-15 leading-[22px] wrap-break-word whitespace-pre-wrap text-text-primary">
            {comment.content}
          </p>
        )}
      </div>
    </li>
  );
};
