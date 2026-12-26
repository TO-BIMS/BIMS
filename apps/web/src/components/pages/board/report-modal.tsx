'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  FieldError,
  ModalTemplate,
  TextareaField,
  useDraftForm,
  type FormDraftState,
} from '@repo/ui';
import { useId, useState } from 'react';

import { ApiError } from '@/api/core';
import { BOARD_REPORT_REASON_MAX } from '@/lib/constants';
import { boardReportRequestSchema, type BoardReportRequest } from '@/lib/schema/board';

type ReportModalProps = {
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  /** 신고할 글·댓글 id */
  targetId: string;
  onClose: () => void;
  /** 글·댓글 신고 요청. 실패하면 던진 오류의 서버 문구를 보여 준다 */
  onSubmit: (request: BoardReportRequest) => Promise<unknown>;
};

/**
 * 신고 모달 (Figma "03 WEB- 커뮤니티 상세 · 신고"). 모달 틀에 신고 문구·입력칸·버튼을 넣는다.
 * useModal의 내용으로 쓴다. 닫히면 성공·오류 상태는 사라지고, 쓰던 사유만 글·댓글마다 따로 남는다.
 */
export const ReportModal = ({ drafts, targetId, onClose, onSubmit }: ReportModalProps) => {
  const formId = useId();
  const [isDone, setIsDone] = useState(false);
  const {
    handleSubmit,
    setError,
    control,
    draftNotice,
    discardDraft,
    formState: { errors, isSubmitting },
  } = useDraftForm<BoardReportRequest>({
    drafts,
    draftKey: targetId,
    resolver: zodResolver(boardReportRequestSchema),
    mode: 'onBlur',
    defaultValues: { reason: '' },
  });

  const submit = async (values: BoardReportRequest) => {
    try {
      await onSubmit(values);
      discardDraft();
      setIsDone(true);
    } catch (error) {
      // 409 "이미 신고했습니다." 같은 명세 문구는 서버가 보낸 그대로 쓴다
      const message =
        error instanceof ApiError ? error.message : '신고하지 못했습니다. 다시 시도해 주세요.';
      setError('root', { message });
    }
  };

  if (isDone) {
    return (
      <ModalTemplate
        title="신고가 접수되었습니다."
        actions={<Button onClick={onClose}>확인</Button>}
      />
    );
  }

  return (
    <ModalTemplate
      isPending={isSubmitting}
      title="신고하기"
      description="운영진이 확인한 뒤 처리합니다."
      actions={
        <>
          {/* 버튼 줄은 모달 틀에 있어 form 속성으로 아래 폼을 제출한다 */}
          <Button type="submit" form={formId} disabled={isSubmitting}>
            {isSubmitting ? '신고 중…' : '신고'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            취소
          </Button>
        </>
      }
    >
      {draftNotice}
      <form id={formId} onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-6">
        <TextareaField
          control={control}
          name="reason"
          label="신고 사유"
          required
          rows={4}
          maxLength={BOARD_REPORT_REASON_MAX}
          placeholder="신고 사유를 입력해 주세요"
        />
        {/* 신고 실패(서버 오류)는 입력 오류가 아니라서 필드 밖에 둔다 */}
        <FieldError message={errors.root?.message} />
      </form>
    </ModalTemplate>
  );
};
