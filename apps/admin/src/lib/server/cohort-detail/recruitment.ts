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

/** 지원 내역 (19번). applications는 그 기수의 신청을 오래된 순으로 */
export const toRecruitment = (
  applications: ApplicationRow[],
  capacity: number,
  now: Date,
): NonNullable<CohortMonitor['recruitment']> => {
  const countOf = (status: ApplicationRow['status']) =>
    applications.filter((application) => application.status === status).length;
  const waiting = applications.filter(
    ({ status }) => status === 'SUBMITTED' || status === 'REVIEWING',
  );
  return {
    received: applications.length,
    reviewed: applications.length - countOf('SUBMITTED'),
    accepted: countOf('ACCEPTED'),
    rejected: countOf('REJECTED'),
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
