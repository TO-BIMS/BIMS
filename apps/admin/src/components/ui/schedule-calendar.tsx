'use client';

import { Button, cn, Icon, useModal, type FormDrafts } from '@repo/ui';
import { useState, type ReactNode } from 'react';

import { useCohorts } from '@/hooks/cohorts';
import { useCourses } from '@/hooks/courses';
import { useSchedules } from '@/hooks/schedules';
import type { Schedule } from '@/lib/schema/schedules';
import {
  getKstDates,
  getMonthRange,
  getMonthWeeks,
  shiftMonth,
  toCalendarEntry,
  type CalendarEntry,
} from '@/lib/utils/schedules';

import { ScheduleDayCell } from './schedule-day-cell';
import { ScheduleDayModal } from './schedule-day-modal';
import { ScheduleModal } from './schedule-modal';
import { ScheduleViewModal } from './schedule-view-modal';

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

type ScheduleCalendarProps = {
  /** null이면 주요 일정 */
  cohortId: string | null;
  /** 서버가 정한 오늘(KST) */
  today: string;
  /** SCHEDULES_EDIT 권한. 없으면 일정을 글로만 본다 (21번) */
  canEdit: boolean;
  /** 달 이동 왼쪽 자리. ADM-06의 과정·기수 선택 상자 */
  children?: ReactNode;
};

/** 월 단위 일정 달력. ADM-06과 기수 상세(ADM-22) 캘린더 탭이 함께 쓴다 (04번) */
export const ScheduleCalendar = ({ cohortId, today, canEdit, children }: ScheduleCalendarProps) => {
  // SPEC: ADM-06 담당 팀원 결정(2026-12-22) 보는 달은 주소가 아니라 화면 안에 기억한다
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState<Schedule | null>(null);
  const [openDate, setOpenDate] = useState('');

  const weeks = getMonthWeeks(month);
  const range = getMonthRange(month);
  const { data: schedules = [], isPending } = useSchedules(
    cohortId ? { cohortId, ...range } : range,
  );
  const { data: cohorts = [] } = useCohorts();
  const { data: courses = [] } = useCourses();

  // 일정에는 과정 코드가 없어서 기수 → 과정 순서로 찾는다
  const courseCodeOf = (id: string | null) => {
    const courseId = cohorts.find((cohort) => cohort.id === id)?.courseId;
    return courses.find((course) => course.id === courseId)?.code ?? null;
  };
  const entriesByDate = new Map<string, CalendarEntry[]>();
  for (const schedule of schedules) {
    const entry = toCalendarEntry(schedule, cohortId === null, courseCodeOf(schedule.cohortId));
    for (const date of getKstDates(schedule)) {
      const entries = entriesByDate.get(date) ?? [];
      entries.push(entry);
      entriesByDate.set(date, entries);
    }
  }
  const getEntries = (date: string) => entriesByDate.get(date) ?? [];

  const openSchedule = (schedule: Schedule) => {
    setSelected(schedule);
    scheduleModal.open();
  };
  const openDay = (date: string) => {
    setOpenDate(date);
    dayModal.open();
  };

  const drafts = useState<FormDrafts>({});
  const scheduleModal = useModal((close) => {
    if (!selected) return null;
    if (!canEdit) return <ScheduleViewModal schedule={selected} onClose={close} />;
    return (
      <ScheduleModal
        schedule={selected}
        cohortId={cohortId}
        today={today}
        drafts={drafts}
        onClose={close}
      />
    );
  });
  const dayModal = useModal((close) => (
    <ScheduleDayModal
      date={openDate}
      entries={getEntries(openDate)}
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
          <Button
            variant="outline"
            size="sm"
            aria-label="이전 달"
            className="w-40 px-0"
            onClick={() => setMonth(shiftMonth(month, -1))}
          >
            <Icon type="chevron-left" className="size-16" />
          </Button>
          <h2 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
            {`${month.slice(0, 4)}년 ${Number(month.slice(5))}월`}
          </h2>
          <Button
            variant="outline"
            size="sm"
            aria-label="다음 달"
            className="w-40 px-0"
            onClick={() => setMonth(shiftMonth(month, 1))}
          >
            <Icon type="chevron-right" className="size-16" />
          </Button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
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
            {weeks.map((week) => (
              <tr key={week[0]}>
                {week.map((date, index) => (
                  <ScheduleDayCell
                    key={date}
                    date={date}
                    isOutsideMonth={!date.startsWith(month)}
                    isToday={date === today}
                    isSunday={index === 0}
                    entries={getEntries(date)}
                    onSelect={openSchedule}
                    onMore={() => openDay(date)}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {/* 달력 틀이 흔들리지 않게 위에 띄운다 */}
        {isPending && (
          <p
            role="status"
            className="absolute inset-0 m-auto h-fit w-fit rounded-lg border-1 border-border-default bg-bg-surface px-20 py-12 text-15 leading-[22px] text-text-secondary"
          >
            일정을 불러오는 중입니다…
          </p>
        )}
      </div>

      {scheduleModal.modal}
      {dayModal.modal}
    </section>
  );
};
