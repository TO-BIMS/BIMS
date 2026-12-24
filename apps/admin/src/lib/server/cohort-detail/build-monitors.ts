import 'server-only';

import { Course } from '@repo/db';
import { getRecruitState, utcToKstDate } from '@repo/utils';

import type { CohortMonitor } from '@/lib/schema/cohort-detail';
import type { RiskStudent } from '@/lib/schema/dashboard';
import type { OperationSettings } from '@/lib/schema/settings';
import type { CohortRecord } from '@/lib/server/cohorts';
import {
  averageAttendanceRate,
  countConsecutiveAbsences,
  getRiskReasons,
  summarizeAttendance,
} from '@/lib/utils/attendance';
import { diffIsoDates } from '@/lib/utils/date';

import { getAssignmentStats, getProjectProgress, loadCoursework } from './coursework-stats';
import type { CohortAttendance } from './load-attendance';
import { loadApplications, toRecruitment } from './recruitment';

type Students = CohortAttendance['students'];

const toCohortInfo = (
  cohort: CohortRecord,
  course: { code: string; name: string },
  now: Date,
): CohortMonitor['cohort'] => ({
  id: String(cohort._id),
  courseCode: course.code,
  courseName: course.name,
  number: cohort.number,
  name: cohort.name,
  status: cohort.status,
  recruitState: getRecruitState(cohort, now),
  recruitStartAt: cohort.recruitStartAt.toISOString(),
  recruitEndAt: cohort.recruitEndAt.toISOString(),
  startDate: utcToKstDate(cohort.startDate),
  endDate: utcToKstDate(cohort.endDate),
});

/** 모집 마감 전이면 모집 마감, 마감 뒤에는 개강, 수업 중이면 수료까지 (19번) */
const toDday = (cohort: CohortRecord, now: Date): CohortMonitor['dday'] => {
  if (cohort.status === 'ENDED') return null;
  const dday = (kind: 'RECRUIT_END' | 'START' | 'END', at: Date) => {
    const date = utcToKstDate(at);
    return { kind, date, days: diffIsoDates(utcToKstDate(now), date) };
  };
  if (cohort.status === 'IN_PROGRESS') return dday('END', cohort.endDate);
  return now <= cohort.recruitEndAt
    ? dday('RECRUIT_END', cohort.recruitEndAt)
    : dday('START', cohort.startDate);
};

const isUrgent = ({ reasons }: RiskStudent) =>
  reasons.includes('LOW_RATE') || reasons.includes('CONSECUTIVE_ABSENCE');

/** 출석률 미달·연속 결석이 먼저, 그다음 출석률이 낮은 순 (15번 `RiskStudent`) */
const toRisks = (students: Students, settings: OperationSettings) => {
  const risks: RiskStudent[] = [];
  for (const { _id, name, statuses } of students) {
    const reasons = getRiskReasons(statuses, settings);
    if (reasons.length === 0) continue;
    const { attendanceRate, late } = summarizeAttendance(statuses);
    risks.push({
      studentId: String(_id),
      name,
      attendanceRate,
      consecutiveAbsences: countConsecutiveAbsences(statuses),
      lateCount: late,
      reasons,
    });
  }
  return risks.sort(
    (a, b) =>
      Number(isUrgent(b)) - Number(isUrgent(a)) ||
      (a.attendanceRate ?? 100) - (b.attendanceRate ?? 100),
  );
};

const toProgressRate = ({ classes }: CohortAttendance, now: Date) => {
  if (classes.length === 0) return null;
  const ended = classes.filter((item) => item.endAt <= now).length;
  return Math.round((ended / classes.length) * 100);
};

/** 수료 기준(운영 설정의 최소 출석률)을 채운 인원. 수업일이 없으면 met은 null */
const toCompletion = (students: Students, rates: (number | null)[], minRate: number) => {
  const known = rates.filter((rate) => rate !== null);
  return {
    met: known.length === 0 ? null : known.filter((rate) => rate >= minRate).length,
    total: students.length,
    completed: students.filter((student) => student.status === 'COMPLETED').length,
  };
};

/** 19번 `CohortMonitor`. 기수 상세와 대시보드 기수 카드(15번)가 함께 쓴다. attendance는 loadAttendance의 결과 */
export const buildMonitors = async (
  cohorts: CohortRecord[],
  attendance: Map<string, CohortAttendance>,
  {
    canViewApplications,
    settings,
    now,
  }: { canViewApplications: boolean; settings: OperationSettings; now: Date },
): Promise<CohortMonitor[]> => {
  const [courses, coursework, applications] = await Promise.all([
    Course.find(
      { _id: { $in: cohorts.map((cohort) => cohort.courseId) } },
      { code: 1, name: 1 },
    ).lean(),
    loadCoursework(cohorts, now),
    canViewApplications ? loadApplications(cohorts) : null,
  ]);
  const courseOf = new Map(courses.map((course) => [String(course._id), course]));

  return cohorts.map((cohort) => {
    const id = String(cohort._id);
    const data = attendance.get(id)!;
    const students = data.students.filter((student) => student.status !== 'DROPPED');
    const rateOf = ({ statuses }: Students[number]) => summarizeAttendance(statuses).attendanceRate;
    const studentIds = new Set(students.map((student) => String(student._id)));
    const started = cohort.status !== 'RECRUITING';
    return {
      cohort: toCohortInfo(cohort, courseOf.get(String(cohort.courseId))!, now),
      dday: toDday(cohort, now),
      risks: cohort.status === 'IN_PROGRESS' ? toRisks(students, settings) : null,
      learning: started
        ? {
            progressRate: toProgressRate(data, now),
            // 하차한 수강생도 하차 전 수업까지 넣는다. 나머지 항목은 뺀다 (19번, 2026-12-24)
            attendanceRate: averageAttendanceRate(data.students.map(rateOf)),
            projectProgress: getProjectProgress(coursework, id),
            ...getAssignmentStats(coursework, id, studentIds),
          }
        : null,
      completion: started
        ? toCompletion(students, students.map(rateOf), settings.attendanceRateMin)
        : null,
      linking:
        cohort.status === 'ENDED'
          ? null
          : {
              linked: students.filter((student) => student.userId).length,
              total: students.length,
            },
      recruitment:
        applications &&
        toRecruitment(
          applications.filter((application) => String(application.cohortId) === id),
          cohort.capacity,
          now,
        ),
    };
  });
};
