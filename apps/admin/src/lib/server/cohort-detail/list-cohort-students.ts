import 'server-only';

import type { CohortStudent } from '@/lib/schema/cohort-detail';
import { findCohort } from '@/lib/server/cohorts';
import { getOperationSettings } from '@/lib/server/settings';
import { getRiskReasons, summarizeAttendance } from '@/lib/utils/attendance';

import { loadAttendance } from './load-attendance';

/** GET /api/cohorts/[id]/students (19번). 이름순, DROPPED 포함. 하차한 수강생의 출결은 하차 전 수업까지 */
export const listCohortStudents = async (id: string): Promise<CohortStudent[]> => {
  const cohort = await findCohort(id);
  const [settings, attendance] = await Promise.all([
    getOperationSettings(),
    loadAttendance([cohort], new Date()),
  ]);
  return attendance
    .get(String(cohort._id))!
    .students.map(({ _id, name, status, userId, statuses }) => {
      const { attendanceRate, late } = summarizeAttendance(statuses);
      return {
        id: String(_id),
        name,
        status,
        linked: Boolean(userId),
        attendanceRate,
        lateCount: late,
        // SPEC: 19 PM 결정(2026-12-17) 위험 신호는 진행 중 기수만 판정하고 하차한 수강생은 뺀다
        isRisk:
          cohort.status === 'IN_PROGRESS' &&
          status !== 'DROPPED' &&
          getRiskReasons(statuses, settings).length > 0,
      };
    });
};
