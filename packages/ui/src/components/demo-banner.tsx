'use client';

import { useSyncExternalStore } from 'react';

import { cn } from '../lib/cn';

export type DemoBannerProps = {
  /** 지금 시각 → 다음 초기화 시각. 앱이 넘긴다(@repo/ui는 @repo/db에 의존하지 않는다) */
  getNextResetAt: (now: Date) => Date;
};

const subscribeEveryMinute = (onChange: () => void) => {
  const id = setInterval(onChange, 60 * 1000);
  return () => clearInterval(id);
};

/** 세 앱 공통 데모 안내 배너 (17번 "화면") */
export const DemoBanner = ({ getNextResetAt }: DemoBannerProps) => {
  // 서버와 하이드레이션 때는 null이라 N이 빌드 시각에 고정되거나 서버·브라우저 값이 어긋나지 않는다
  const hoursLeft = useSyncExternalStore(
    subscribeEveryMinute,
    () => {
      const now = new Date();
      return Math.ceil((getNextResetAt(now).getTime() - now.getTime()) / (60 * 60 * 1000));
    },
    () => null,
  );

  return (
    <aside
      aria-label="데모 안내"
      className="flex flex-col items-center justify-center bg-bg-brand px-16 py-8 text-12 leading-[18px] md:flex-row md:gap-26 md:text-13 md:leading-[22px]"
    >
      {/* SPEC: 17 PM 결정(2026-12-23) 세 앱이 같은 주소를 쓰므로 환경 변수 없이 여기에 적는다 */}
      <a
        href="https://about.bims.kr"
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold text-text-link underline"
      >
        프로젝트 소개 보기
      </a>
      {/* 시간을 알기 전에도 자리를 잡아 두어 화면이 밀리지 않게 한다 */}
      <span className="text-text-secondary">
        데모 사이트입니다.{' '}
        <span className={cn(hoursLeft === null && 'invisible')}>
          다음 초기화까지{' '}
          <strong className="font-bold text-text-primary">약 {hoursLeft ?? 'N'}시간</strong>
        </span>
      </span>
    </aside>
  );
};
