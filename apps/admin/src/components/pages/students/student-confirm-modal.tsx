'use client';

import { Button, ModalTemplate, Notice } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';

type StudentConfirmModalProps = {
  title: string;
  description: string;
  confirm: string;
  variant?: 'primary' | 'danger';
  isPending: boolean;
  errorMessage?: string;
  onConfirm: () => void;
  onClose: () => void;
};

/** 수강생 상세의 확인창: 성별 변경, 복귀, 계정 연결 해제, 메모 삭제 (07번) */
export const StudentConfirmModal = ({
  title,
  description,
  confirm,
  variant = 'primary',
  isPending,
  errorMessage,
  onConfirm,
  onClose,
}: StudentConfirmModalProps) => (
  <ModalTemplate
    className="wrap-break-word"
    isPending={isPending}
    title={title}
    description={description}
    actions={
      <>
        <Button variant={variant} onClick={onConfirm} disabled={isPending}>
          {isPending ? '처리 중…' : confirm}
        </Button>
        <ModalCancelButton onClick={onClose} disabled={isPending} />
      </>
    }
  >
    {errorMessage && <Notice tone="error" title={errorMessage} />}
  </ModalTemplate>
);
