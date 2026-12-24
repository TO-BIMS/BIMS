'use client';

import { Button, useModal } from '@repo/ui';

import type { AdminCommentListItem } from '@/lib/schema/board';

import { CommentDetailModal } from './comment-detail-modal';

export const CommentDetailButton = ({ comment }: { comment: AdminCommentListItem }) => {
  const { open, modal } = useModal((close) => (
    <CommentDetailModal comment={comment} onClose={close} />
  ));

  return (
    <>
      <Button variant="secondary" size="sm" className="whitespace-nowrap" onClick={open}>
        상세보기
      </Button>
      {modal}
    </>
  );
};
