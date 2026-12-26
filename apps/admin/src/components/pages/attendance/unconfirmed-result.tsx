'use client';

import { EmptyState, useModal, type FormDrafts } from '@repo/ui';
import { useState } from 'react';

import { AttendanceEditModal, ErrorState } from '@/components/ui';
import { useUnconfirmed } from '@/hooks/attendance';
import { useCohorts } from '@/hooks/cohorts';
import { UNCONFIRMED_REASON_LABELS } from '@/lib/constants';
import type { UnconfirmedItem } from '@/lib/schema/attendance';

import { AttendanceLoading } from './attendance-loading';
import { UnconfirmedTable } from './unconfirmed-table';

type UnconfirmedResultProps = {
  courseId: string;
  cohortId: string;
  reason: string;
  canViewStudent: boolean;
};

/** 미확인 목록과 확정 모달. 목록은 한 번에 받아 화면에서 거른다 (08번 ADM-12) */
export const UnconfirmedResult = ({
  courseId,
  cohortId,
  reason,
  canViewStudent,
}: UnconfirmedResultProps) => {
  const [confirming, setConfirming] = useState<UnconfirmedItem | null>(null);
  const unconfirmed = useUnconfirmed();
  const { data: cohorts = [] } = useCohorts();

  const drafts = useState<FormDrafts>({});
  const confirmModal = useModal(
    (close) =>
      confirming && (
        <AttendanceEditModal
          scheduleId={confirming.scheduleId}
          studentId={confirming.studentId}
          studentName={confirming.studentName}
          date={confirming.date}
          finalStatus="UNCONFIRMED"
          checkInAt={null}
          checkOutAt={null}
          drafts={drafts}
          onClose={close}
          // SPEC: 08 ADM-12 제목은 "출결 확정", 상자에는 미확인 사유, 결과는 조퇴 포함 5개 (2026-12-22 PM 결정)
          title="출결 확정"
          reasonLabel={UNCONFIRMED_REASON_LABELS[confirming.reason]}
        />
      ),
  );

  const renderContent = () => {
    if (unconfirmed.isPending) return <AttendanceLoading />;
    if (unconfirmed.isLoadingError) {
      return (
        <ErrorState message={unconfirmed.error.message} onRetry={() => unconfirmed.refetch()} />
      );
    }

    // 미확인 항목에는 과정이 없어 기수 목록에서 찾는다
    const courseIds = new Map(cohorts.map((cohort) => [cohort.id, cohort.courseId]));
    const items = unconfirmed.data.filter(
      (item) =>
        (courseId === '' || courseIds.get(item.cohortId) === courseId) &&
        (cohortId === '' || item.cohortId === cohortId) &&
        (reason === '' || item.reason === reason),
    );
    if (items.length === 0) return <EmptyState title="확정할 미확인 출결이 없습니다." />;

    return (
      <div className="flex flex-col gap-16">
        <UnconfirmedTable
          items={items}
          canViewStudent={canViewStudent}
          onConfirm={(item) => {
            setConfirming(item);
            confirmModal.open();
          }}
        />
        <p className="text-13 leading-[18px] text-text-secondary">
          확정하면 출결 현황에 결석 · 조퇴 등으로 반영됩니다.
        </p>
      </div>
    );
  };

  return (
    <section aria-label="미확인 목록">
      {renderContent()}
      {confirmModal.modal}
    </section>
  );
};
