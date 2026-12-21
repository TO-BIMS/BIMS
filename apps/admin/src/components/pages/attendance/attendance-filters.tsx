import type { CohortStatus } from '@repo/db/constants';
import type { IsoDate } from '@repo/db/schemas';
import { DateInput, Select } from '@repo/ui';

import type { AttendanceOptions } from '@/lib/schema/attendance';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';
import { formatKstTime } from '@/lib/utils/date';

const STATUS_LABELS: Record<CohortStatus, string> = {
  RECRUITING: '모집 중',
  IN_PROGRESS: '진행 중',
  ENDED: '종료',
};

type AttendanceFiltersProps = {
  cohorts: AdminCohortListItem[];
  courseId: string;
  cohortId: string;
  date: IsoDate;
  today: IsoDate;
  /** 그날 수업. 2개 이상일 때만 수업 선택 상자를 보여 준다 */
  schedules: AttendanceOptions['schedules'];
  scheduleId: string;
  onCohortChange: (courseId: string, cohortId: string) => void;
  onDateChange: (date: IsoDate) => void;
  onScheduleChange: (scheduleId: string) => void;
};

/** 과정 → 기수 → 날짜(→ 수업) 선택 상자 */
export const AttendanceFilters = ({
  cohorts,
  courseId,
  cohortId,
  date,
  today,
  schedules,
  scheduleId,
  onCohortChange,
  onDateChange,
  onScheduleChange,
}: AttendanceFiltersProps) => {
  const courseNames = new Map(cohorts.map((cohort) => [cohort.courseId, cohort.courseName]));
  const courseOptions = [...courseNames].map(([value, label]) => ({ value, label }));
  const cohortOptions = cohorts
    .filter((cohort) => cohort.courseId === courseId)
    .map((cohort) => ({
      value: cohort.id,
      label: `${cohort.name} (${STATUS_LABELS[cohort.status]})`,
    }));

  return (
    <>
      <div className="w-160">
        <Select
          size="xs"
          label="과정"
          placeholder="과정 선택"
          options={courseOptions}
          value={courseId}
          onChange={(value) => onCohortChange(value, '')}
        />
      </div>
      <div className="w-208">
        <Select
          size="xs"
          label="기수"
          placeholder="기수 선택"
          options={cohortOptions}
          value={cohortId}
          onChange={(value) => onCohortChange(courseId, value)}
          disabled={courseId === ''}
        />
      </div>
      <div className="w-160">
        <DateInput
          size="xs"
          label="날짜"
          max={today}
          value={date}
          // 날짜를 지우거나 미래를 직접 입력하면 오늘로 돌아간다
          onChange={(value) => onDateChange(value === '' || value > today ? today : value)}
          disabled={cohortId === ''}
        />
      </div>
      {schedules.length > 1 && (
        <div className="w-240">
          <Select
            size="xs"
            label="수업"
            options={schedules.map((item) => ({
              value: item.id,
              label: `${formatKstTime(item.startAt)} ~ ${formatKstTime(item.endAt)} ${item.title}`,
            }))}
            value={scheduleId}
            onChange={onScheduleChange}
          />
        </div>
      )}
    </>
  );
};
