'use client';

import type { IsoDate } from '@repo/db/schemas';
import { EmptyState } from '@repo/ui';

import { AttendanceBoard } from './attendance-board';
import { SAMPLE_CANCELED_DATE, SAMPLE_NO_CLASS_DATE } from './attendance-samples';

type AttendanceResultProps = { cohortId: string; date: IsoDate; today: IsoDate };

/** 고른 조건의 결과. 수업이 없으면 표 대신 안내를 보여 준다 */
export const AttendanceResult = ({ cohortId, date, today }: AttendanceResultProps) => {
  const renderContent = () => {
    if (cohortId === '') return <EmptyState title="과정과 기수를 선택해 주세요." />;
    if (date === SAMPLE_CANCELED_DATE) return <EmptyState title="휴강한 수업입니다." />;
    if (date === SAMPLE_NO_CLASS_DATE) {
      return (
        <EmptyState
          title="이 날짜에는 수업이 없습니다."
          description="수업이 있는 날짜를 고르면 출결 현황을 볼 수 있어요."
        />
      );
    }
    return <AttendanceBoard date={date} isToday={date === today} />;
  };

  return <section aria-label="출결 결과">{renderContent()}</section>;
};
