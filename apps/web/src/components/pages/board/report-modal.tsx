'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { Modal } from '@/components/ui';
import { BOARD_REPORT_REASON_MAX } from '@/lib/constants';
import { boardReportRequestSchema, type BoardReportRequest } from '@/lib/schema/board';

const FORM_ID = 'report-form';
const buttonClass = 'h-40 rounded-[10px] px-16 text-14 leading-[20px] font-bold';
const primaryButtonClass = `${buttonClass} bg-action-primary text-text-inverse hover:bg-action-primary-hover disabled:opacity-50`;

type ReportModalProps = {
  onClose: () => void;
  /** 글·댓글 신고 요청. 실패하면 던진 오류의 서버 문구를 보여 준다 */
  onSubmit: (request: BoardReportRequest) => Promise<unknown>;
};

/**
 * 신고 모달 (Figma "03 WEB- 커뮤니티 상세 · 신고"). 모달 틀에 신고 문구·입력칸·버튼을 넣는다.
 * 부르는 곳이 열려 있을 때만 그린다. 닫히면 입력·성공·오류 상태가 함께 사라져, 응답이 늦게 와도 다음 신고에 남지 않는다.
 */
export const ReportModal = ({ onClose, onSubmit }: ReportModalProps) => {
  const [isDone, setIsDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BoardReportRequest>({
    resolver: zodResolver(boardReportRequestSchema),
    mode: 'onBlur',
    defaultValues: { reason: '' },
  });
  const reason = useWatch({ control, name: 'reason' });

  const submit = async (values: BoardReportRequest) => {
    try {
      await onSubmit(values);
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
      <Modal
        isOpen
        onClose={onClose}
        title="신고가 접수되었습니다."
        actions={
          <button type="button" onClick={onClose} className={primaryButtonClass}>
            확인
          </button>
        }
      />
    );
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="신고하기"
      description="운영진이 확인한 뒤 처리해요."
      actions={
        <>
          <button
            type="button"
            onClick={onClose}
            className={`${buttonClass} border-1 border-border-default text-text-body hover:bg-bg-subtle`}
          >
            취소
          </button>
          {/* 버튼 줄은 모달 틀에 있어 form 속성으로 아래 폼을 제출한다 */}
          <button
            type="submit"
            form={FORM_ID}
            disabled={isSubmitting}
            className={primaryButtonClass}
          >
            {isSubmitting ? '신고 중…' : '신고'}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <label htmlFor="report-reason" className="text-14 leading-[20px] font-bold">
            신고 사유 <span className="font-normal text-text-link">(필수)</span>
          </label>
          <span className="text-12 leading-[16px] text-base-400 tabular-nums">
            {reason.length}/{BOARD_REPORT_REASON_MAX}
          </span>
        </div>
        <textarea
          id="report-reason"
          rows={4}
          maxLength={BOARD_REPORT_REASON_MAX}
          placeholder="신고 사유를 입력해 주세요"
          aria-invalid={errors.reason ? true : undefined}
          className="resize-none rounded-[10px] border-1 border-border-default px-16 py-12 text-15 leading-[22px] text-text-primary placeholder:text-base-400 focus:border-brand-periwinkle-600 focus:outline-none"
          {...register('reason')}
        />
        {(errors.reason ?? errors.root) && (
          <p role="alert" className="text-14 leading-[20px] text-red-600">
            {errors.reason?.message ?? errors.root?.message}
          </p>
        )}
      </form>
    </Modal>
  );
};
