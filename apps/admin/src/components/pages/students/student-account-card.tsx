import { Notice } from '@repo/ui';

import type { AdminStudentDetail } from '@/lib/schema/students';
import { formatKstDateTime } from '@/lib/utils/date';

export const StudentAccountCard = ({ student }: { student: AdminStudentDetail }) => {
  const { member, linkedAt, invite } = student;

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="text-17 leading-[26px] font-bold text-text-primary">계정 연결</h2>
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
      {!member && invite?.emailFailed && (
        <Notice
          tone="warning"
          title="마지막 초대 메일이 전송되지 않았습니다. 초대 메일을 재발송해 주세요."
          className="mt-16"
        />
      )}
    </section>
  );
};
