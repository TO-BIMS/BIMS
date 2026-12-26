'use client';

import { Button, ModalTemplate, Notice } from '@repo/ui';

import { ModalCancelButton } from './modal-cancel-button';

const MODAL_TEXTS = {
  accept: {
    title: '합격 처리',
    description: '로 합격 안내와 초대 링크가 발송됩니다.',
    detail:
      '승인하면 확정 대기가 되고 초대 링크가 만들어집니다. 지원자가 수강을 확정하면 수강생으로 등록됩니다. 포트폴리오 파일은 바로 삭제됩니다.',
    confirm: '승인하고 발송',
    variant: 'primary',
  },
  reject: {
    title: '불합격 확정',
    description: '로 불합격 안내가 발송됩니다.',
    detail: '처리 결과가 기록되고 포트폴리오 파일은 바로 삭제됩니다.',
    confirm: '불합격 확정',
    variant: 'danger',
  },
  resend: {
    title: '초대 메일 재발송',
    description: '로 새 초대 링크가 발송됩니다.',
    detail: '이전 초대 링크는 더 이상 쓸 수 없습니다.',
    confirm: '재발송',
    variant: 'primary',
  },
} as const;

type DecisionModalProps = {
  type: keyof typeof MODAL_TEXTS;
  email: string;
  isPending: boolean;
  /** 지금 상태에서 할 수 없으면 true */
  isDisabled: boolean;
  errorMessage?: string;
  onConfirm: () => void;
  onClose: () => void;
};

/** 승인·불합격·초대 메일 재발송 확인창. 신청 상세(ADM-08)와 수강생 상세(ADM-10)가 함께 쓴다 (05·07번) */
export const DecisionModal = ({
  type,
  email,
  isPending,
  isDisabled,
  errorMessage,
  onConfirm,
  onClose,
}: DecisionModalProps) => {
  const { title, description, detail, confirm, variant } = MODAL_TEXTS[type];

  return (
    <ModalTemplate
      // 긴 이메일이 카드 밖으로 나가지 않게 한다
      className="wrap-break-word"
      isPending={isPending}
      title={title}
      description={`${email}${description}`}
      actions={
        <>
          <Button variant={variant} onClick={onConfirm} disabled={isPending || isDisabled}>
            {isPending ? '처리 중…' : confirm}
          </Button>
          <ModalCancelButton onClick={onClose} disabled={isPending} />
        </>
      }
    >
      <p className="text-13 leading-[20px] text-text-secondary">{detail}</p>
      {errorMessage && <Notice tone="error" title={errorMessage} />}
    </ModalTemplate>
  );
};
