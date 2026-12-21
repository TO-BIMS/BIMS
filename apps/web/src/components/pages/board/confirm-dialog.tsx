'use client';

import { Button, ModalTemplate } from '@repo/ui';

type ConfirmDialogProps = {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** 삭제 확인창 (글·댓글 삭제). useModal의 내용으로 쓴다 */
export const ConfirmDialog = ({ message, onConfirm, onCancel }: ConfirmDialogProps) => (
  <ModalTemplate
    title={message}
    actions={
      <>
        <Button variant="outline" onClick={onCancel}>
          취소
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          삭제
        </Button>
      </>
    }
  />
);
