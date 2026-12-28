'use client';

import { useState } from 'react';

import { InviteDone } from './invite-done';
import { InviteForm } from './invite-form';

type InviteLinkProps = {
  code: string;
  cohortName: string;
  cohortBadge: string;
  nickname: string;
  needsEmailCode: boolean;
  qrBaseUrl?: string;
};

/** 입력 폼을 보여 주다가 수강 확정에 성공하면 이동 없이 완료 화면으로 바꾼다 */
export const InviteLink = ({
  code,
  cohortName,
  cohortBadge,
  nickname,
  needsEmailCode,
  qrBaseUrl,
}: InviteLinkProps) => {
  const [isLinked, setIsLinked] = useState(false);

  if (isLinked) return <InviteDone cohortBadge={cohortBadge} qrBaseUrl={qrBaseUrl} isJustLinked />;

  return (
    <InviteForm
      code={code}
      cohortName={cohortName}
      cohortBadge={cohortBadge}
      nickname={nickname}
      needsEmailCode={needsEmailCode}
      onLinked={() => setIsLinked(true)}
    />
  );
};
