import type { ScheduleType } from '@repo/db/constants';

// 시안(ADM-06) 예시 값. JavaScript 단계에서 GET /api/schedules 응답으로 바꾸고 이 파일을 지운다.
export type ScheduleSample = {
  date: string;
  label: string;
  tone: 'class' | 'brand' | 'fe' | 'be' | 'leave' | 'canceled' | 'holiday';
  /** null이면 서버가 만든 항목(모집·개강·팀 프로젝트, 공휴일)이라 누를 수 없다 */
  type: ScheduleType | null;
  /** 연차·병가는 관리자 이름 */
  title: string;
  /** null이면 전체 일정 */
  cohortName: string | null;
  start: string;
  end: string;
  canceled?: boolean;
  /** 반복 일정이면 저장·삭제할 때 범위를 고른다 */
  recurring?: boolean;
};

export const SAMPLE_TODAY = '2026-12-16';

const item = (
  date: string,
  label: string,
  tone: ScheduleSample['tone'],
  type: ScheduleType | null,
  title = '',
  cohortName: string | null = null,
  start = '09:00',
  end = '18:00',
): ScheduleSample => ({ date, label, tone, type, title, cohortName, start, end });

export const MAIN_SAMPLES: ScheduleSample[] = [
  item(
    '2026-12-03',
    '행사 · 온라인 설명회 · 전체',
    'brand',
    'SPECIAL',
    '온라인 설명회',
    null,
    '19:00',
    '21:00',
  ),
  item('2026-12-07', 'BE 8기 3차 팀 프로젝트 시작', 'be', null),
  item(
    '2026-12-11',
    '행사 · 현직자 멘토링 · FE 16기',
    'fe',
    'SPECIAL',
    '현직자 멘토링',
    'FE 16기',
    '19:00',
    '21:00',
  ),
  item(
    '2026-12-15',
    '행사 · 오프라인 설명회 · 전체',
    'brand',
    'SPECIAL',
    '오프라인 설명회',
    null,
    '14:00',
    '16:00',
  ),
  item('2026-12-16', '연차·병가 · 데모 관리자', 'leave', 'LEAVE', '데모 관리자'),
  item('2026-12-17', 'FE 16기 2차 팀 프로젝트 시작', 'fe', null),
  item('2026-12-18', 'FE 17기 모집 마감', 'fe', null),
  item('2026-12-21', '연차·병가 · 데모 매니저', 'leave', 'LEAVE', '데모 매니저'),
  item('2026-12-22', '연차·병가 · 데모 매니저', 'leave', 'LEAVE', '데모 매니저'),
  item(
    '2026-12-23',
    '프로젝트 · 중간 발표 · FE 16기',
    'fe',
    'PROJECT',
    '중간 발표',
    'FE 16기',
    '14:00',
    '16:00',
  ),
  item('2026-12-24', 'BE 8기 3차 팀 프로젝트 종료', 'be', null),
  {
    ...item('2026-12-24', '휴강 · AI 2기 09:00', 'canceled', 'CLASS', 'AI 2기 정규 수업', 'AI 2기'),
    canceled: true,
    recurring: true,
  },
  // 아래 두 개는 시안에 없다. "+N개 더"를 보려고 넣었다
  item(
    '2026-12-24',
    '행사 · 채용 설명회 · 전체',
    'brand',
    'SPECIAL',
    '채용 설명회',
    null,
    '15:00',
    '17:00',
  ),
  item('2026-12-24', '연차·병가 · 데모 관리자', 'leave', 'LEAVE', '데모 관리자'),
  item('2026-12-25', '휴무 · 성탄절', 'holiday', null),
  item('2026-12-30', 'BE 8기 수료', 'be', null),
  item('2027-01-01', '휴무 · 신정', 'holiday', null),
];

const CLASS_DAYS = [
  1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23, 24, 28, 29, 30, 31,
];

export const COHORT_SAMPLES: ScheduleSample[] = [
  ...CLASS_DAYS.map((day) => ({
    ...item(
      `2026-12-${String(day).padStart(2, '0')}`,
      '수업 · 09:00 ~ 18:00',
      'class',
      'CLASS',
      'FE 16기 정규 수업',
      'FE 16기',
    ),
    recurring: true,
  })),
  item(
    '2026-12-11',
    '행사 · 현직자 멘토링 19:00',
    'brand',
    'SPECIAL',
    '현직자 멘토링',
    'FE 16기',
    '19:00',
    '21:00',
  ),
  item('2026-12-17', '2차 팀 프로젝트 시작', 'brand', null),
  item(
    '2026-12-23',
    '프로젝트 · 중간 발표 14:00',
    'brand',
    'PROJECT',
    '중간 발표',
    'FE 16기',
    '14:00',
    '16:00',
  ),
  {
    ...item(
      '2026-12-25',
      '휴강 · 09:00 ~ 18:00',
      'canceled',
      'CLASS',
      'FE 16기 정규 수업',
      'FE 16기',
    ),
    canceled: true,
    recurring: true,
  },
  {
    ...item(
      '2027-01-01',
      '휴강 · 09:00 ~ 18:00',
      'canceled',
      'CLASS',
      'FE 16기 정규 수업',
      'FE 16기',
    ),
    canceled: true,
    recurring: true,
  },
];
