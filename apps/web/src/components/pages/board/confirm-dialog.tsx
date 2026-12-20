'use client';

import { Button, Modal } from '@repo/ui';

type ConfirmDialogProps = {
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** 삭제 확인창 (글·댓글 삭제) */
export const ConfirmDialog = ({ isOpen, message, onConfirm, onCancel }: ConfirmDialogProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onCancel}
    title={message}
    actions={
      <>
        <Button variant="outline" size="sm" onClick={onCancel}>
          취소
        </Button>
        <Button variant="danger" size="sm" onClick={onConfirm}>
          삭제
        </Button>
      </>
    }
  />
);
