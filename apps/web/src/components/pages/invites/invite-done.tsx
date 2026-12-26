'use client';

import { buttonVariants, CohortBadge } from '@repo/ui';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { ResultCard } from '@/components/ui';

type InviteDoneProps = {
  cohortBadge: string;
  /** QR 출결 앱 주소. 없는 환경(Preview·스테이징)에서는 버튼을 숨긴다 */
  qrBaseUrl?: string;
  /** 방금 이 화면에서 확정했으면 true, 이미 확정한 링크를 다시 열었으면 false */
  isJustLinked: boolean;
};

/** WEB-15 수강 확정 완료·이미 확정함 */
export const InviteDone = ({ cohortBadge, qrBaseUrl, isJustLinked }: InviteDoneProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // 폼이 사라지며 잃은 포커스를 옮겨 확정된 것을 화면 읽기 프로그램이 읽게 한다
  useEffect(() => {
    if (isJustLinked) titleRef.current?.focus();
  }, [isJustLinked]);

  return (
    <ResultCard
      tone="success"
      title={isJustLinked ? '수강이 확정되었습니다' : '이미 수강을 확정했습니다.'}
      titleRef={titleRef}
      description={isJustLinked ? '이제 QR 출결과 기수 커뮤니티를 이용할 수 있습니다.' : undefined}
    >
      <div className="mt-12">
        <CohortBadge badge={cohortBadge} />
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
    </ResultCard>
  );
};
