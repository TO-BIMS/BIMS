import 'server-only';

import { Application, type ApplicationDoc } from '@repo/db';
import { utcToKstDate } from '@repo/utils';

import type { CohortMonitor } from '@/lib/schema/cohort-detail';
import type { CohortRecord } from '@/lib/server/cohorts';
import { diffIsoDates } from '@/lib/utils/date';

type ApplicationRow = Pick<ApplicationDoc, 'cohortId' | 'name' | 'status'> & {
  _id: ApplicationDoc['cohortId'];
  createdAt: Date;
};

const WAITING_MAX = 3;

/** 기수들의 신청, 오래된 순 */
export const loadApplications = (cohorts: CohortRecord[]) =>
  Application.find(
    { cohortId: { $in: cohorts.map((cohort) => cohort._id) } },
    { cohortId: 1, name: 1, status: 1, createdAt: 1 },
  )
    .sort({ createdAt: 1, _id: 1 })
    .lean<ApplicationRow[]>();

const countOf = (applications: ApplicationRow[], status: ApplicationRow['status']) =>
  applications.filter((application) => application.status === status).length;

/** 수강 확정 현황 (19번). 신청으로 세므로 하차한 수강생도 확정에 들어간다 */
export const toEnrollment = (applications: ApplicationRow[]) => {
  const confirmed = countOf(applications, 'CONFIRMED');
  return { confirmed, total: confirmed + countOf(applications, 'ACCEPTED') };
};

/** 지원 내역 (19번). applications는 그 기수의 신청을 오래된 순으로 */
export const toRecruitment = (
  applications: ApplicationRow[],
  capacity: number,
  now: Date,
): NonNullable<CohortMonitor['recruitment']> => {
  const waiting = applications.filter(
    ({ status }) => status === 'SUBMITTED' || status === 'REVIEWING',
  );
  return {
    received: applications.length,
    reviewed: applications.length - countOf(applications, 'SUBMITTED'),
    accepted: toEnrollment(applications).total,
    rejected: countOf(applications, 'REJECTED'),
    capacity,
    receivedRate: Math.round((applications.length / capacity) * 100),
    waiting: waiting.slice(0, WAITING_MAX).map(({ _id, name, createdAt }) => ({
      applicationId: String(_id),
      name,
      createdAt: createdAt.toISOString(),
      waitingDays: diffIsoDates(utcToKstDate(createdAt), utcToKstDate(now)),
    })),
    waitingCount: waiting.length,
  };
};
