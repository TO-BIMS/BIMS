'use client';

import { Button, buttonVariants, ModalTemplate } from '@repo/ui';

type ConfirmDialogProps = {
  message: string;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** 삭제 확인창 (글·댓글 삭제). useModal의 내용으로 쓴다 */
export const ConfirmDialog = ({ message, isPending, onConfirm, onCancel }: ConfirmDialogProps) => (
  <ModalTemplate
    isPending={isPending}
    title={message}
    actions={
      <>
        <Button variant="danger" onClick={onConfirm} disabled={isPending}>
          삭제
        </Button>
        {/* 첫 버튼(삭제)에 초점이 가면 Enter로 지워지므로 취소에 준다. React autoFocus는 dialog에 안 먹고 Button은 ref를 안 받는다 */}
        <button
          type="button"
          ref={(button) => button?.setAttribute('autofocus', '')}
          className={buttonVariants({ variant: 'outline' })}
          onClick={onCancel}
          disabled={isPending}
        >
          취소
        </button>
      </>
    }
  />
);
