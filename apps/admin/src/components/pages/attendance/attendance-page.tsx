'use client';

import { buttonVariants, DateInput, EmptyState, Icon, Select } from '@repo/ui';
import Link from 'next/link';
import { useState } from 'react';

import { AttendanceResult } from './attendance-result';
import { SAMPLE_CANCELED_DATE, SAMPLE_NO_CLASS_DATE, SAMPLE_TODAY } from './attendance-samples';

// 시안(ADM-11) 예시 값. JavaScript 단계에서 GET /api/cohorts 응답으로 바꾼다.
const COURSES = [{ value: 'FE', label: '프론트엔드' }];
const COHORTS = [{ value: 'FE 16기', label: 'FE 16기 (진행 중)' }];

export const AttendancePage = () => {
  const [course, setCourse] = useState('FE');
  const [cohort, setCohort] = useState('FE 16기');
  const [date, setDate] = useState(SAMPLE_TODAY);

  const isToday = date === SAMPLE_TODAY;
  const hasClass = date !== SAMPLE_NO_CLASS_DATE && date !== SAMPLE_CANCELED_DATE;

  const changeCourse = (value: string) => {
    setCourse(value);
    setCohort('');
  };

  const renderDateStatus = () => {
    if (!hasClass) return '수업 없는 날';
    if (!isToday) return '지난 날짜 · 자동 갱신 안 함';
    return (
      <span className="flex h-42 items-center gap-8 rounded-[10px] bg-status-success-bg px-14 text-status-success-text">
        <span
          aria-hidden
          className="size-14 rounded-full border-4 border-status-success-border bg-status-success-fg"
        />
        자동 갱신 · 방금 갱신
      </span>
    );
  };

  const renderContent = () => {
    if (cohort === '') return <EmptyState title="과정과 기수를 선택해 주세요." />;
    if (date === SAMPLE_CANCELED_DATE) return <EmptyState title="휴강한 수업입니다." />;
    if (date === SAMPLE_NO_CLASS_DATE) {
      return (
        <EmptyState
          title="이 날짜에는 수업이 없습니다."
          description="수업이 있는 날짜를 고르면 출결 현황을 볼 수 있어요."
        />
      );
    }
    return <AttendanceResult date={date} isToday={isToday} />;
  };

  return (
    // 배경을 화면 끝까지 칠하려고 layout main의 여백만큼 밖으로 뺀다
    <div className="-mx-32 -my-40 flex min-h-screen flex-col gap-24 bg-bg-page px-32 py-40">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-heading text-28 font-bold text-text-primary">출결 현황</h1>
          <p className="mt-6 text-15 leading-[22px] text-text-secondary">
            QR로 스캔하면 몇 초 안에 이 표에 반영돼요.
          </p>
        </div>
        <Link href="/attendance/unconfirmed" className={buttonVariants({ variant: 'secondary' })}>
          미확인 출결 3건 보기
          <Icon type="chevron-right" className="size-14" />
        </Link>
      </header>

      <div className="flex items-end gap-12">
        <div className="w-160">
          <Select
            size="xs"
            label="과정"
            placeholder="과정 선택"
            options={COURSES}
            value={course}
            onChange={changeCourse}
          />
        </div>
        <div className="w-208">
          <Select
            size="xs"
            label="기수"
            placeholder="기수 선택"
            options={COHORTS}
            value={cohort}
            onChange={setCohort}
            disabled={course === ''}
          />
        </div>
        <div className="w-160">
          <DateInput
            size="xs"
            label="날짜"
            max={SAMPLE_TODAY}
            value={date}
            // 날짜를 지우면 오늘로 돌아간다
            onChange={(value) => setDate(value || SAMPLE_TODAY)}
            disabled={cohort === ''}
          />
        </div>
        {cohort !== '' && (
          <div className="ml-auto flex h-42 items-center text-14 font-bold text-text-secondary">
            {renderDateStatus()}
          </div>
        )}
      </div>

      {renderContent()}

      <p className="text-13 leading-[18px] text-text-secondary">
        시간은 한국 시간, 판정은 서버 시각 기준이에요. 수강생 이름만 표시하고 다른 개인정보는 보여
        주지 않아요.
      </p>
    </div>
  );
};
