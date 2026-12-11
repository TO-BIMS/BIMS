'use client';

import { cn } from '@repo/ui';
import { useState } from 'react';

import { useEditComment } from '@/hooks/board';
import type { BoardComment } from '@/lib/schema/board';
import { isEdited } from '@/lib/utils/board';
import { formatDate } from '@/lib/utils/date';

import { AuthorLabel } from './author-label';
import { CommentEditForm } from './comment-edit-form';

type CommentItemProps = {
  postId: string;
  comment: BoardComment;
  /** 내 댓글이고 활성 회원일 때 (밴은 수정·삭제 불가, docs/specs/10) */
  canManage: boolean;
  isDeleting: boolean;
  onDelete: () => void;
};

const actionClass =
  '-my-6 rounded-md px-6 py-6 text-neutral-400 hover:bg-neutral-50 disabled:opacity-50';

/** 댓글 하나. 왼쪽 작성자, 오른쪽 작성일과 수정·삭제. 수정을 누르면 본문 자리에 입력창이 열린다 */
export const CommentItem = ({
  postId,
  comment,
  canManage,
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
    <li className="border-b-1 border-neutral-100 py-12">
      <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-4 text-14 leading-[20px]">
        <AuthorLabel author={comment.author} />
        <div className="flex shrink-0 items-center gap-4 text-neutral-500">
          <time dateTime={comment.createdAt}>{formatDate(comment.createdAt)}</time>
          {isEdited(comment) && (
            <span className="text-12 leading-[16px] text-neutral-400">(수정됨)</span>
          )}
          {canManage && !isEditing && (
            <>
              <span aria-hidden className="text-neutral-300">
                |
              </span>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className={cn(actionClass, 'hover:text-neutral-900')}
              >
                수정
              </button>
              <span aria-hidden className="text-neutral-300">
                |
              </span>
              <button
                type="button"
                onClick={onDelete}
                disabled={isDeleting}
                className={cn(actionClass, 'hover:text-red-600')}
              >
                삭제
              </button>
            </>
          )}
        </div>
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
        <p className="mt-6 text-14 leading-[22px] wrap-break-word whitespace-pre-wrap text-neutral-800">
          {comment.content}
        </p>
      )}
    </li>
  );
};
