'use client';

import { Button, useModal, type FormDrafts } from '@repo/ui';
import { useState } from 'react';

import type { Assignment } from '@/lib/schema/cohort-detail';
import { formatKstDateTime } from '@/lib/utils/date';

import { AssignmentDeleteButton } from './assignment-delete-button';
import { AssignmentModal } from './assignment-modal';

type AssignmentInfoProps = {
  cohortId: string;
  cohortBadge: string;
  assignment: Assignment;
  canEdit: boolean;
  onError: (message: string) => void;
};

export const AssignmentInfo = ({
  cohortId,
  cohortBadge,
  assignment,
  canEdit,
  onError,
}: AssignmentInfoProps) => {
  const { round, title, description, dueAt, submittedCount, studentCount } = assignment;
  const drafts = useState<FormDrafts>({});
  const editModal = useModal((close) => (
    <AssignmentModal
      cohortId={cohortId}
      cohortBadge={cohortBadge}
      assignment={assignment}
      round={round}
      drafts={drafts}
      onClose={close}
    />
  ));

  return (
    <section className="flex flex-col gap-14 rounded-lg border-1 border-border-default bg-bg-surface p-24 text-14 leading-[20px] text-text-secondary">
      <div className="flex items-start justify-between gap-24">
        <h2 className="min-w-0 text-18 leading-[34px] font-bold break-words text-text-primary">
          {round}차 과제 · {title}
        </h2>
        {canEdit && (
          <div className="flex shrink-0 gap-8">
            <Button variant="secondary" size="sm" onClick={editModal.open}>
              수정
            </Button>
            <AssignmentDeleteButton
              cohortId={cohortId}
              assignmentId={assignment.id}
              onError={onError}
            />
            {editModal.modal}
          </div>
        )}
      </div>
      {description && (
        <p className="break-words whitespace-pre-wrap text-text-body">{description}</p>
      )}
      <p className="flex gap-20">
        <span>
          마감 <strong className="text-text-primary">{formatKstDateTime(dueAt)}</strong>
        </span>
        <span>
          제출 <strong className="text-text-primary">{submittedCount}</strong>/{studentCount}
        </span>
      </p>
    </section>
  );
};
