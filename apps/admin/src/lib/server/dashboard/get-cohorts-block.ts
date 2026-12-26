import 'server-only';

import { Cohort, connectDB } from '@repo/db';
import { getCohortStatus } from '@repo/utils';

import type { AdminContext } from '@/lib/auth';
import type { CohortsBlock } from '@/lib/schema/dashboard';
import { buildMonitors, loadAttendance } from '@/lib/server/cohort-detail';
import type { CohortRecord } from '@/lib/server/cohorts';
import { canAccess } from '@/lib/server/role-permissions';
import { getOperationSettings } from '@/lib/server/settings';

/** GET /api/dashboard/cohorts (15번). 진행 중(개강일 순) 다음에 모집이 시작된 기수(모집 마감 순, 신청 관리 권한이 있을 때만) */
export const getCohortsBlock = async (role: AdminContext['role']): Promise<CohortsBlock> => {
  await connectDB();
  const now = new Date();
  const canViewApplications = await canAccess(role, 'APPLICATIONS');
  const [inProgress, recruiting, criteria] = await Promise.all([
    Cohort.find({ status: 'IN_PROGRESS' }).sort({ startDate: 1, _id: 1 }).lean<CohortRecord[]>(),
    canViewApplications
      ? Cohort.find({ status: 'RECRUITING', recruitStartAt: { $lte: now } })
          .sort({ recruitEndAt: 1, _id: 1 })
          .lean<CohortRecord[]>()
      : [],
    getOperationSettings(),
  ]);
  // 수료일이 지난 기수는 저장된 상태와 상관없이 종료라 뺀다 (04번 "자동 종료")
  const cohorts = [...inProgress, ...recruiting].filter(
    (cohort) => getCohortStatus(cohort, now) !== 'ENDED',
  );
  const attendance = await loadAttendance(cohorts, now);
  const monitors = await buildMonitors(cohorts, attendance, {
    canViewApplications,
    settings: criteria,
    now,
  });
  return {
    // 수업 중 카드에는 모집·수강 확정 현황을 넣지 않는다 (15번 "기수 요약 카드 대상")
    cohorts: monitors.map((monitor) =>
      monitor.cohort.status === 'IN_PROGRESS'
        ? { ...monitor, recruitment: null, enrollment: null }
        : monitor,
    ),
    criteria,
  };
};
