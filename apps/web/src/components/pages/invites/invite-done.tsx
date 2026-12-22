'use client';

import { buttonVariants, CohortBadge } from '@repo/ui';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { InviteResultCard } from './invite-result-card';

type InviteDoneProps = {
  cohortName: string;
  /** QR 출결 앱 주소. 없는 환경(Preview·스테이징)에서는 버튼을 숨긴다 */
  qrBaseUrl?: string;
  /** 방금 이 화면에서 연동했으면 true, 이미 연동된 링크를 다시 열었으면 false */
  isJustLinked: boolean;
};

/** WEB-15 연동 완료·이미 연결됨 */
export const InviteDone = ({ cohortName, qrBaseUrl, isJustLinked }: InviteDoneProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // 폼이 사라지며 잃은 포커스를 옮겨 연동된 것을 화면 읽기 프로그램이 읽게 한다
  useEffect(() => {
    if (isJustLinked) titleRef.current?.focus();
  }, [isJustLinked]);

  return (
    <InviteResultCard
      tone="success"
      title={isJustLinked ? '연동이 완료되었어요' : '이미 연결되었습니다.'}
      titleRef={titleRef}
      description={
        isJustLinked
          ? '이제 인증 수강생이에요. QR 출결과 기수 커뮤니티를 이용할 수 있어요.'
          : undefined
      }
    >
      <div className="mt-12">
        <CohortBadge badge={cohortName} />
      </div>
      <div className="mt-28 flex flex-wrap justify-center gap-10">
        <Link href="/mypage" className={buttonVariants({ variant: 'outline' })}>
          마이페이지
        </Link>
        {qrBaseUrl && (
          <a href={qrBaseUrl} className={buttonVariants({})}>
            QR 출결 열기
          </a>
        )}
      </div>
    </InviteResultCard>
  );
};
