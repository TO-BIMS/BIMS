'use client';

import { Button, useModal, type FormDrafts } from '@repo/ui';
import { useState } from 'react';

import { useRestoreStudent } from '@/hooks/students';
import type { AdminStudentDetail } from '@/lib/schema/students';

import { StudentConfirmModal } from './student-confirm-modal';
import { StudentDropModal } from './student-drop-modal';

/** 제목 오른쪽 버튼 하나. 하차한 수강생은 "복귀", 나머지는 "DROP 처리" (07번) */
export const StudentDropActions = ({ student }: { student: AdminStudentDetail }) => {
  const drafts = useState<FormDrafts>({});
  const restore = useRestoreStudent(student.id);

  const dropModal = useModal((close) => (
    <StudentDropModal student={student} drafts={drafts} onClose={close} />
  ));
  const restoreModal = useModal((close) => (
    <StudentConfirmModal
      title="수강생 복귀"
      description="하차 처리를 취소하고 재적 상태로 되돌립니다. 하차 기록은 이력에 남습니다."
      confirm="복귀"
      isPending={restore.isPending}
      errorMessage={restore.error?.message}
      onConfirm={() => restore.mutate(undefined, { onSuccess: close })}
      onClose={close}
    />
  ));
  const openRestore = () => {
    restore.reset();
    restoreModal.open();
  };

  return (
    <>
      {student.status === 'DROPPED' ? (
        <Button variant="secondary" onClick={openRestore}>
          복귀
        </Button>
      ) : (
        <Button variant="secondary" onClick={dropModal.open}>
          DROP 처리
        </Button>
      )}
      {dropModal.modal}
      {restoreModal.modal}
    </>
  );
};
