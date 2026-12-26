'use client';

import { Button } from '@repo/ui';
import { useEffect, useRef } from 'react';

import { ResultCard } from '@/components/ui';

/** WEB-14 탈퇴 완료 */
export const WithdrawDone = () => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // 마이페이지가 사라지며 잃은 포커스를 옮겨 탈퇴된 것을 화면 읽기 프로그램이 읽게 한다
  useEffect(() => titleRef.current?.focus(), []);

  return (
    <ResultCard tone="success" title="탈퇴가 완료되었습니다" titleRef={titleRef}>
      {/* 로그인 때 받은 캐시가 남지 않게 router 이동이 아니라 홈을 새로 연다 */}
      {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination */}
      <Button onClick={() => window.location.assign('/')} className="mt-28">
        홈으로
      </Button>
    </ResultCard>
  );
};
