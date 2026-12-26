'use client';

import { Button, EmptyState, useModal, type FormDrafts } from '@repo/ui';
import { useState } from 'react';

import { BlockLoading, ErrorState, ErrorToast } from '@/components/ui';
import { useAssignments } from '@/hooks/cohort-detail';
import { useErrorToast } from '@/hooks/ui';

import { AssignmentInfo } from './assignment-info';
import { AssignmentModal } from './assignment-modal';
import { CohortDetailTabs } from './cohort-detail-tabs';
import { RoundTabs } from './round-tabs';
import { SubmissionTable } from './submission-table';

type CohortAssignmentsProps = { cohortId: string; cohortBadge: string; canEdit: boolean };

/** 수업 과제 탭. 등록하면 새 차수를 골라야 해서 탭 줄의 등록 버튼까지 함께 그린다 */
export const CohortAssignments = ({ cohortId, cohortBadge, canEdit }: CohortAssignmentsProps) => {
  const { data: assignments, error, isPending, refetch } = useAssignments(cohortId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { message, showError } = useErrorToast();

  // 고르지 않았거나 고른 차수가 삭제됐으면 가장 최근 차수를 보여 준다 (19번)
  const latest = assignments?.at(-1);
  const current = assignments?.find(({ id }) => id === selectedId) ?? latest;

  const drafts = useState<FormDrafts>({});
  const createModal = useModal((close) => (
    <AssignmentModal
      cohortId={cohortId}
      cohortBadge={cohortBadge}
      assignment={null}
      round={(latest?.round ?? 0) + 1}
      onSaved={({ id }) => setSelectedId(id)}
      drafts={drafts}
      onClose={close}
    />
  ));

  return (
    <>
      <CohortDetailTabs
        cohortId={cohortId}
        tab="assignments"
        action={
          canEdit && (
            <Button size="md" onClick={createModal.open} disabled={!assignments}>
              과제 등록
            </Button>
          )
        }
      />
      {isPending && <BlockLoading />}
      {!isPending && !assignments && (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      )}
      {assignments?.length === 0 && (
        <EmptyState
          title="등록한 과제가 없습니다."
          description="과제를 쓰지 않는 기수라면 차수를 만들지 않아도 됩니다."
        />
      )}
      {assignments && current && (
        <div className="flex flex-col gap-16">
          <RoundTabs rounds={assignments} currentId={current.id} onChange={setSelectedId} />
          <AssignmentInfo
            cohortId={cohortId}
            cohortBadge={cohortBadge}
            assignment={current}
            canEdit={canEdit}
            onError={showError}
          />
          {/* 차수를 바꾸면 줄마다 있는 저장 상태도 새로 시작한다 */}
          <SubmissionTable
            key={current.id}
            cohortId={cohortId}
            assignmentId={current.id}
            canEdit={canEdit}
            onError={showError}
          />
        </div>
      )}
      {createModal.modal}
      <ErrorToast message={message} />
    </>
  );
};
