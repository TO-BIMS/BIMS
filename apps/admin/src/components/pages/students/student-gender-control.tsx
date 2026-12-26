'use client';

import type { StudentGender } from '@repo/db/constants';
import { SegmentedControl, useModal } from '@repo/ui';
import { useState } from 'react';

import { useUpdateStudent } from '@/hooks/students';
import { STUDENT_GENDER_LABELS } from '@/lib/constants';
import type { AdminStudentDetail } from '@/lib/schema/students';

import { StudentConfirmModal } from './student-confirm-modal';

const GENDER_OPTIONS = Object.entries(STUDENT_GENDER_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/** 성별 선택. 확인창에서 저장에 성공해야 선택이 바뀐다 (07번) */
export const StudentGenderControl = ({ student }: { student: AdminStudentDetail }) => {
  const [gender, setGender] = useState<StudentGender>('MALE');
  const { mutate, isPending, error, reset } = useUpdateStudent(student.id);

  const { open, modal } = useModal((close) => (
    <StudentConfirmModal
      title="성별 변경"
      description={`성별을 ${gender === 'MALE' ? '남으로' : '여로'} 변경하시겠습니까?`}
      confirm="변경"
      isPending={isPending}
      errorMessage={error?.message}
      onConfirm={() => mutate({ gender }, { onSuccess: close })}
      onClose={close}
    />
  ));

  return (
    <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
      <SegmentedControl
        size="sm"
        aria-label="성별"
        options={GENDER_OPTIONS}
        value={student.gender ?? ''}
        onChange={(value) => {
          reset();
          setGender(value as StudentGender);
          open();
        }}
      />
      <span className="text-13 leading-[18px] text-text-secondary">
        다른 값을 누르면 확인 창이 뜹니다
      </span>
      {modal}
    </div>
  );
};
