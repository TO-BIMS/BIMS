'use client';

import { Button, cn, Icon, useModal } from '@repo/ui';
import { useState, type ReactNode } from 'react';

import { ScheduleDayCell } from './schedule-day-cell';
import { ScheduleDayModal } from './schedule-day-modal';
import { ScheduleModal } from './schedule-modal';
import {
  COHORT_SAMPLES,
  MAIN_SAMPLES,
  SAMPLE_TODAY,
  type ScheduleSample,
} from './schedule-samples';
import { ScheduleViewModal } from './schedule-view-modal';

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

// 시안의 2026년 12월(11.29 ~ 1.2). 달 이동은 JavaScript 단계에서 만든다.
const SAMPLE_MONTH = '2026-12';
const SAMPLE_WEEKS = [0, 1, 2, 3, 4].map((week) =>
  WEEKDAY_LABELS.map((_, weekday) =>
    new Date(Date.UTC(2026, 10, 29 + week * 7 + weekday)).toISOString().slice(0, 10),
  ),
);

type ScheduleCalendarProps = {
  /** null이면 주요 일정 */
  cohortName: string | null;
  /** manager는 일정을 글로만 본다 */
  canEdit: boolean;
  /** 달 이동 왼쪽 자리. ADM-06의 과정·기수 선택 상자 */
  children?: ReactNode;
};

/** 월 단위 일정 달력. ADM-06과 기수 상세(ADM-22) 캘린더 탭이 함께 쓴다 (04번) */
export const ScheduleCalendar = ({ cohortName, canEdit, children }: ScheduleCalendarProps) => {
  const [selected, setSelected] = useState<ScheduleSample | null>(null);
  const [openDate, setOpenDate] = useState('');

  const samples = cohortName === null ? MAIN_SAMPLES : COHORT_SAMPLES;
  const getSchedules = (date: string) => samples.filter((schedule) => schedule.date === date);

  const openSchedule = (schedule: ScheduleSample) => {
    setSelected(schedule);
    scheduleModal.open();
  };
  const openDay = (date: string) => {
    setOpenDate(date);
    dayModal.open();
  };

  const scheduleModal = useModal((close) => {
    if (!selected?.type) return null;
    if (!canEdit)
      return <ScheduleViewModal schedule={{ ...selected, type: selected.type }} onClose={close} />;
    return <ScheduleModal schedule={selected} cohortName={cohortName} onClose={close} />;
  });
  const dayModal = useModal((close) => (
    <ScheduleDayModal
      date={openDate}
      schedules={getSchedules(openDate)}
      onSelect={(schedule) => {
        close();
        openSchedule(schedule);
      }}
      onClose={close}
    />
  ));

  return (
    <section aria-label="일정 달력" className="flex flex-col gap-24">
      <div className="flex items-end gap-12">
        {children}
        <div className="flex h-46 flex-1 items-center justify-center gap-20">
          <Button variant="outline" size="sm" aria-label="이전 달" className="w-40 px-0">
            <Icon type="chevron-left" className="size-16" />
          </Button>
          <h2 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
            2026년 12월
          </h2>
          <Button variant="outline" size="sm" aria-label="다음 달" className="w-40 px-0">
            <Icon type="chevron-right" className="size-16" />
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
        <table className="w-full table-fixed border-separate border-spacing-0">
          <thead>
            <tr className="h-56 bg-bg-subtle text-15 text-text-secondary">
              {WEEKDAY_LABELS.map((label, index) => (
                <th key={label} className={cn(index === 0 && 'text-status-caution-fg')}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SAMPLE_WEEKS.map((week) => (
              <tr key={week[0]}>
                {week.map((date, index) => (
                  <ScheduleDayCell
                    key={date}
                    date={date}
                    isOutsideMonth={!date.startsWith(SAMPLE_MONTH)}
                    isToday={date === SAMPLE_TODAY}
                    isSunday={index === 0}
                    schedules={getSchedules(date)}
                    onSelect={openSchedule}
                    onMore={() => openDay(date)}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {scheduleModal.modal}
      {dayModal.modal}
    </section>
  );
};
