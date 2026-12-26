'use client';

import { Button, useModal } from '@repo/ui';
import { useState } from 'react';

import { useDeleteStudentMemo } from '@/hooks/students';
import type { AdminStudentDetail } from '@/lib/schema/students';
import { formatKstDateTime } from '@/lib/utils/date';

import { StudentConfirmModal } from './student-confirm-modal';
import { StudentMemoForm } from './student-memo-form';

type StudentMemoCardProps = { student: AdminStudentDetail; canEdit: boolean };

export const StudentMemoCard = ({ student, canEdit }: StudentMemoCardProps) => {
  const [deletingId, setDeletingId] = useState('');
  const { mutate, isPending, error, reset } = useDeleteStudentMemo(student.id);

  const { open, modal } = useModal((close) => (
    <StudentConfirmModal
      title="메모 삭제"
      description="메모를 삭제하시겠습니까? 삭제한 메모는 되돌릴 수 없습니다."
      confirm="삭제"
      variant="danger"
      isPending={isPending}
      errorMessage={error?.message}
      onConfirm={() => mutate(deletingId, { onSuccess: close })}
      onClose={close}
    />
  ));

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="text-17 leading-[26px] font-bold text-text-primary">관리자 메모</h2>
      {canEdit && <StudentMemoForm studentId={student.id} />}
      {student.memos.length === 0 ? (
        <p className="mt-16 text-15 text-text-secondary">작성한 메모가 없습니다.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border-divider">
          {student.memos.map(({ id, content, by, at }) => (
            <li key={id} className="flex items-start gap-24 py-14 last:pb-0">
              <p className="min-w-0 flex-1 py-6 text-14 leading-[22px] wrap-anywhere whitespace-pre-wrap text-text-primary">
                {content}
              </p>
              <p className="shrink-0 py-6 text-13 leading-[22px] text-text-secondary">
                {by.name} · {formatKstDateTime(at)}
              </p>
              {canEdit && (
                <Button
                  variant="dangerOutline"
                  size="table"
                  aria-label={`${formatKstDateTime(at)} 메모 삭제`}
                  onClick={() => {
                    reset();
                    setDeletingId(id);
                    open();
                  }}
                >
                  삭제
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {modal}
    </section>
  );
};
