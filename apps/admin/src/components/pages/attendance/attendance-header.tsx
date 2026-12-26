'use client';

import { buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

import { useUnconfirmed } from '@/hooks/attendance';

/** 제목과 미확인 목록(ADM-12) 버튼 */
export const AttendanceHeader = () => {
  const unconfirmedCount = useUnconfirmed().data?.length ?? 0;

  return (
    <header className="flex items-end justify-between">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          출결 현황
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          QR로 스캔하면 몇 초 안에 이 표에 반영됩니다.
        </p>
      </div>
      <Link href="/attendance/unconfirmed" className={buttonVariants({ variant: 'secondary' })}>
        미확인 출결 {unconfirmedCount > 0 && `${unconfirmedCount}건 `}보기
        <Icon type="chevron-right" className="size-14" />
      </Link>
    </header>
  );
};
