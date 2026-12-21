'use client';

import type { AttendanceFinalStatus } from '@repo/db/constants';
import type { IsoDate, IsoDateTime } from '@repo/db/schemas';
import { Button, ModalTemplate, SegmentedField, TextareaField } from '@repo/ui';
import { useForm } from 'react-hook-form';

import { formatDotDateWithWeekday, formatKstTime } from '@/lib/utils/date';

const RESULT_OPTIONS = [
  { value: 'PRESENT', label: '출석' },
  { value: 'LATE', label: '지각' },
  { value: 'EARLY_LEAVE', label: '조퇴' },
  { value: 'ABSENT', label: '결석' },
  { value: 'EXCUSED', label: '공결' },
];

type AttendanceEditModalProps = {
  studentName: string;
  date: IsoDate;
  /** null = 기록 없음 */
  finalStatus: AttendanceFinalStatus | null;
  checkInAt: IsoDateTime | null;
  checkOutAt: IsoDateTime | null;
  onClose: () => void;
};

/** 출결 수정 모달. useModal의 내용으로 쓴다. ADM-11·12와 수강생 상세(ADM-10)가 함께 쓴다 (08번). 저장은 JavaScript 단계에서 연결한다 */
export const AttendanceEditModal = ({
  studentName,
  date,
  finalStatus,
  checkInAt,
  checkOutAt,
  onClose,
}: AttendanceEditModalProps) => {
  const currentOption = RESULT_OPTIONS.find((option) => option.value === finalStatus);
  const { control } = useForm({
    mode: 'onBlur',
    defaultValues: { finalStatus: currentOption?.value ?? '', reason: '' },
  });

  const emptyLabel = finalStatus === 'UNCONFIRMED' ? '미확인' : '기록 없음';
  const times = [
    checkInAt && `입실 ${formatKstTime(checkInAt)}`,
    checkOutAt && `퇴실 ${formatKstTime(checkOutAt)}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <ModalTemplate
      title="출결 수정"
      actions={
        <>
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button>저장</Button>
        </>
      }
    >
      <p className="rounded-[10px] bg-bg-subtle px-14 py-12 text-14 leading-[20px] text-text-body">
        {studentName} · {formatDotDateWithWeekday(date)} · 지금 결과:{' '}
        <strong className="text-text-primary">{currentOption?.label ?? emptyLabel}</strong>
        {times && ` (${times})`}
      </p>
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
      <p className="text-13 leading-[18px] text-text-secondary">
        출처는 “관리자 수정”으로, 수정자 · 수정 시각과 함께 남아요.
      </p>
    </ModalTemplate>
  );
};
