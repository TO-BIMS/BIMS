import { utcToKstDate } from '../date';

type CohortTerm = { status: 'RECRUITING' | 'IN_PROGRESS' | 'ENDED'; endDate: Date };

/** 04번 운영 상태. 수료일 다음 날 0시(KST)부터는 저장된 값과 상관없이 ENDED */
export const getCohortStatus = ({ status, endDate }: CohortTerm, now: Date) =>
  utcToKstDate(now) > utcToKstDate(endDate) ? ('ENDED' as const) : status;
