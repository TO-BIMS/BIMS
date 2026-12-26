'use client';

import { Button, CohortBadge, useModal, type FormDrafts } from '@repo/ui';
import Link from 'next/link';
import { useState } from 'react';

import { StudentStatusBadge } from '@/components/ui';
import { STUDENT_GENDER_LABELS } from '@/lib/constants';
import type { AdminStudentDetail } from '@/lib/schema/students';
import { formatPhone } from '@/lib/utils/students';

import { StudentEditModal } from './student-edit-modal';
import { StudentGenderControl } from './student-gender-control';
import { StudentStatusModal } from './student-status-modal';

type StudentInfoCardProps = { student: AdminStudentDetail; canEdit: boolean };

export const StudentInfoCard = ({ student, canEdit }: StudentInfoCardProps) => {
  const editDrafts = useState<FormDrafts>({});
  const statusDrafts = useState<FormDrafts>({});
  const editModal = useModal((close) => (
    <StudentEditModal student={student} drafts={editDrafts} onClose={close} />
  ));
  const statusModal = useModal((close) => (
    <StudentStatusModal student={student} drafts={statusDrafts} onClose={close} />
  ));

  const renderGender = () => {
    if (canEdit) return <StudentGenderControl student={student} />;
    return student.gender ? STUDENT_GENDER_LABELS[student.gender] : '-';
  };

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <div className="flex items-center justify-between">
        <h2 className="text-17 leading-[26px] font-bold text-text-primary">수강생 정보</h2>
        {canEdit && (
          <Button variant="secondary" size="sm" onClick={editModal.open}>
            정보 수정
          </Button>
        )}
      </div>
      <dl className="mt-16 grid grid-cols-[140px_1fr] gap-x-16 gap-y-12 text-15 leading-[24px] text-text-primary">
        <dt className="font-bold text-text-secondary">이름</dt>
        <dd className="font-bold break-all">{student.name}</dd>
        <dt className="font-bold text-text-secondary">이메일</dt>
        <dd className="break-all">{student.email}</dd>
        <dt className="font-bold text-text-secondary">전화번호</dt>
        <dd>{student.phone ? formatPhone(student.phone) : '-'}</dd>
        <dt className="self-center font-bold text-text-secondary">성별</dt>
        <dd>{renderGender()}</dd>
        <dt className="font-bold text-text-secondary">기수</dt>
        <dd>
          <Link href={`/cohorts/${student.cohortId}`} aria-label={`${student.cohortName} 상세`}>
            <CohortBadge badge={student.cohortBadge} />
          </Link>
        </dd>
        <dt className="self-center font-bold text-text-secondary">상태</dt>
        <dd className="flex items-center gap-12">
          <StudentStatusBadge status={student.status} size="md" />
          {canEdit && student.status !== 'DROPPED' && (
            <Button variant="link" onClick={statusModal.open}>
              상태 변경
            </Button>
          )}
        </dd>
      </dl>
      {editModal.modal}
      {statusModal.modal}
    </section>
  );
};
