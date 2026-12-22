import { SCHEDULE_TYPE_LABELS } from '@/lib/constants';
import type { Schedule } from '@/lib/schema/schedules';
import { formatKstTime, toKstDate } from '@/lib/utils/date';

export type ScheduleTone =
  'class' | 'brand' | 'fe' | 'be' | 'ai' | 'leave' | 'canceled' | 'holiday';

/** 달력 칸에 그릴 일정 하나 */
export type CalendarEntry = { schedule: Schedule; label: string; tone: ScheduleTone };

const DAY_MS = 24 * 60 * 60 * 1000;

const COURSE_TONES = new Map<string, ScheduleTone>([
  ['FE', 'fe'],
  ['BE', 'be'],
  ['AI', 'ai'],
]);

/**
 * 일정 칸의 문구와 색(ADM-06 담당 팀원 결정). 주요 일정은 대상을 붙이고 기수 있는 일정은 과정 색,
 * 기수 캘린더는 시간을 붙인다. courseCode는 그 일정 기수의 과정 코드(없으면 null)
 */
export const toCalendarEntry = (
  schedule: Schedule,
  isMain: boolean,
  courseCode: string | null,
): CalendarEntry => {
  const time = formatKstTime(schedule.startAt);
  const range = `${time} ~ ${formatKstTime(schedule.endAt)}`;
  const entry = (label: string, tone: ScheduleTone) => ({ schedule, label, tone });

  if (schedule.type === 'CLASS') {
    if (isMain) return entry(`휴강 · ${schedule.cohortName} ${time}`, 'canceled');
    if (schedule.canceledAt) return entry(`휴강 · ${range}`, 'canceled');
    return entry(`수업 · ${range}`, 'class');
  }
  if (schedule.type === 'LEAVE') return entry(`연차·병가 · ${schedule.title}`, 'leave');
  if (schedule.type === 'HOLIDAY') return entry(`휴무 · ${schedule.title}`, 'holiday');

  const courseTone = (courseCode && COURSE_TONES.get(courseCode)) || 'brand';
  // 모집·개강·팀 프로젝트처럼 서버가 만든 항목은 제목을 그대로 쓴다
  if (
    schedule.type === 'RECRUIT' ||
    schedule.type === 'COURSE' ||
    schedule.type === 'TEAM_PROJECT'
  ) {
    return entry(schedule.title, isMain ? courseTone : 'brand');
  }
  const typeLabel = SCHEDULE_TYPE_LABELS[schedule.type];
  if (isMain) {
    return entry(
      `${typeLabel} · ${schedule.title} · ${schedule.cohortName ?? '전체'}`,
      schedule.cohortId ? courseTone : 'brand',
    );
  }
  return entry(`${typeLabel} · ${schedule.title} ${time}`, 'brand');
};

/** 일정이 걸친 KST 날짜들. 끝 시각이 자정이면 그날은 빼고, 시작과 끝이 같으면 하루다 */
export const getKstDates = (schedule: Schedule) => {
  const first = toKstDate(schedule.startAt);
  const last = toKstDate(new Date(Date.parse(schedule.endAt) - 1).toISOString());
  const dates = [first];
  let date = first;
  while (date < last) {
    date = new Date(Date.parse(`${date}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);
    dates.push(date);
  }
  return dates;
};
