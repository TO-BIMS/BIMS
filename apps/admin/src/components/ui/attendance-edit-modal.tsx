'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { AttendanceFinalStatus } from '@repo/db/constants';
import type { IsoDate, IsoDateTime } from '@repo/db/schemas';
import {
  Button,
  FieldError,
  ModalTemplate,
  SegmentedField,
  TextareaField,
  useDraftForm,
  type FormDraftState,
} from '@repo/ui';
import { useId } from 'react';

import { useUpdateAttendance } from '@/hooks/attendance';
import { ATTENDANCE_STATUS_LABELS } from '@/lib/constants';
import {
  updateAttendanceRequestSchema,
  type UpdateAttendanceRequest,
} from '@/lib/schema/attendance';
import { formatDotDateWithWeekday, formatKstTime } from '@/lib/utils/date';

const RESULT_OPTIONS = (['PRESENT', 'LATE', 'EARLY_LEAVE', 'ABSENT', 'EXCUSED'] as const).map(
  (value) => ({ value, label: ATTENDANCE_STATUS_LABELS[value] }),
);

const formSchema = updateAttendanceRequestSchema.pick({ finalStatus: true, reason: true });
type FormValues = Pick<UpdateAttendanceRequest, 'finalStatus' | 'reason'>;

type AttendanceEditModalProps = {
  scheduleId: string;
  studentId: string;
  studentName: string;
  date: IsoDate;
  /** null = 기록 없음 */
  finalStatus: AttendanceFinalStatus | null;
  checkInAt: IsoDateTime | null;
  checkOutAt: IsoDateTime | null;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onClose: () => void;
  /** 미확인 목록(ADM-12)은 "출결 확정" */
  title?: string;
  /** 미확인 사유(입실 없음 등). 있으면 지금 결과 대신 보여 준다 */
  reasonLabel?: string;
};

/** 출결 수정 모달. ADM-11·12와 수강생 상세(ADM-10)가 함께 쓴다 (08번). useModal의 내용으로 쓴다 */
export const AttendanceEditModal = ({
  scheduleId,
  studentId,
  studentName,
  date,
  finalStatus,
  checkInAt,
  checkOutAt,
  drafts,
  onClose,
  title = '출결 수정',
  reasonLabel,
}: AttendanceEditModalProps) => {
  const formId = useId();
  const { mutate, isPending, error } = useUpdateAttendance();
  const { control, handleSubmit, draftNotice, discardDraft } = useDraftForm<FormValues>({
    drafts,
    draftKey: `${scheduleId}:${studentId}`,
    resolver: zodResolver(formSchema, {
      error: (issue) =>
        issue.path?.[0] === 'finalStatus' ? '결과를 선택해 주세요.' : '사유를 입력해 주세요.',
    }),
    mode: 'onBlur',
    defaultValues: {
      finalStatus: RESULT_OPTIONS.find((option) => option.value === finalStatus)?.value,
      reason: '',
    },
  });

  const save = (values: FormValues) =>
    mutate(
      { scheduleId, studentId, ...values },
      {
        onSuccess: () => {
          discardDraft();
          onClose();
        },
      },
    );

  const times = [
    checkInAt && `입실 ${formatKstTime(checkInAt)}`,
    checkOutAt && `퇴실 ${formatKstTime(checkOutAt)}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <ModalTemplate
      isPending={isPending}
      title={title}
      actions={
        <>
          {/* 버튼 줄은 ModalTemplate에 있어 form 속성으로 아래 폼을 제출한다 */}
          <Button type="submit" form={formId} disabled={isPending}>
            {isPending ? '저장 중…' : '저장'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      {draftNotice}
      <p className="rounded-[10px] bg-bg-subtle px-14 py-12 text-14 leading-[20px] text-text-body">
        {studentName} · {formatDotDateWithWeekday(date)} ·{' '}
        {reasonLabel ? (
          <strong className="text-text-primary">{reasonLabel}</strong>
        ) : (
          <>
            지금 결과:{' '}
            <strong className="text-text-primary">
              {finalStatus ? ATTENDANCE_STATUS_LABELS[finalStatus] : '기록 없음'}
            </strong>
            {times && ` (${times})`}
          </>
        )}
      </p>
      <form id={formId} onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-20">
        <SegmentedField
          control={control}
          name="finalStatus"
          label="결과"
          required
          options={RESULT_OPTIONS}
        />
        <TextareaField
          control={control}
          name="reason"
          label="사유"
          required
          maxLength={200}
          placeholder="사유를 입력하세요"
        />
        {/* 저장 실패(서버 오류)는 입력 오류가 아니라서 필드 밖에 둔다 */}
        <FieldError message={error?.message} />
      </form>
      <p className="text-13 leading-[18px] text-text-secondary">
        출처는 “관리자 수정”으로, 수정자 · 수정 시각과 함께 남습니다.
      </p>
    </ModalTemplate>
  );
};
