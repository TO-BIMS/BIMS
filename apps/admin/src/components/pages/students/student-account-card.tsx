'use client';

import { Button, Notice, useModal } from '@repo/ui';

import { DecisionModal } from '@/components/ui';
import { useUnlinkStudent, type useResendStudentInvite } from '@/hooks/students';
import type { AdminStudentDetail } from '@/lib/schema/students';
import { formatKstDateTime } from '@/lib/utils/date';

import { StudentConfirmModal } from './student-confirm-modal';

type StudentAccountCardProps = {
  student: AdminStudentDetail;
  canEdit: boolean;
  /** 메일 경고를 상세 화면 위에 보여 주므로 훅은 상세에서 부른다 */
  resend: ReturnType<typeof useResendStudentInvite>;
};

export const StudentAccountCard = ({ student, canEdit, resend }: StudentAccountCardProps) => {
  const { member, linkedAt, invite } = student;
  const isDropped = student.status === 'DROPPED';
  const unlink = useUnlinkStudent(student.id);
  // 방금 보낸 결과 경고와 "마지막 초대 메일" 안내가 겹치지 않게 한다
  const hasResendWarning = resend.data !== undefined && resend.data.email !== 'SENT';

  const resendModal = useModal((close) => (
    <DecisionModal
      type="resend"
      email={student.email}
      isPending={resend.isPending}
      isDisabled={member !== null || isDropped}
      errorMessage={resend.error?.message}
      onConfirm={() => resend.mutate(undefined, { onSuccess: close })}
      onClose={close}
    />
  ));
  const unlinkModal = useModal((close) => (
    <StudentConfirmModal
      title="계정 연결 해제"
      description={`${student.name} 수강생과 회원 계정의 연결을 해제합니다. 이미 사용한 초대 링크로는 다시 연결할 수 없으므로, 다시 연결하려면 초대 메일을 재발송해야 합니다.`}
      confirm="연결 해제"
      variant="danger"
      isPending={unlink.isPending}
      errorMessage={unlink.error?.message}
      onConfirm={() => unlink.mutate(undefined, { onSuccess: close })}
      onClose={close}
    />
  ));

  const openResend = () => {
    resend.reset();
    resendModal.open();
  };
  const openUnlink = () => {
    // 연결 전에 보낸 재발송 경고가 해제한 뒤에 다시 나오지 않게 한다
    resend.reset();
    unlink.reset();
    unlinkModal.open();
  };

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="text-17 leading-[26px] font-bold text-text-primary">회원 계정</h2>
      <p className="mt-16 rounded-md bg-bg-subtle px-18 py-16 text-14 leading-[24px] text-text-secondary">
        {member ? (
          <>
            <strong className="mr-12 text-15 text-text-primary">{member.nickname}</strong>
            {linkedAt && `${formatKstDateTime(linkedAt)} 연결`}
          </>
        ) : (
          '연결된 계정이 없습니다.'
        )}
      </p>
      {!member && !isDropped && invite?.emailFailed && !hasResendWarning && (
        <Notice
          tone="warning"
          title="마지막 초대 메일이 전송되지 않았습니다. 초대 메일을 재발송해 주세요."
          className="mt-16"
        />
      )}
      {canEdit && member && (
        <Button variant="outline" className="mt-16" onClick={openUnlink}>
          계정 연결 해제
        </Button>
      )}
      {canEdit && !member && (
        <div className="mt-16 flex flex-wrap items-center gap-12">
          <Button variant="secondary" onClick={openResend} disabled={isDropped}>
            초대 메일 재발송
          </Button>
          {isDropped && (
            <p className="text-13 leading-[18px] text-text-secondary">
              하차한 수강생입니다. 먼저 복귀 처리해 주세요.
            </p>
          )}
        </div>
      )}
      {resendModal.modal}
      {unlinkModal.modal}
    </section>
  );
};
