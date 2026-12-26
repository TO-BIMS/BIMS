import { queryOptions } from '@tanstack/react-query';

import {
  getCohortsBlock,
  getPendingBlock,
  getStudentsBlock,
  getSystemBlock,
  getTodayBlock,
  getWeekBlock,
} from '@/api/dashboard';
import { dashboardKeys } from '@/lib/query/query-key';

export const todayBlockQueryOptions = () =>
  queryOptions({ queryKey: dashboardKeys.today(), queryFn: getTodayBlock });

export const pendingBlockQueryOptions = () =>
  queryOptions({ queryKey: dashboardKeys.pending(), queryFn: getPendingBlock });

export const cohortsBlockQueryOptions = () =>
  queryOptions({ queryKey: dashboardKeys.cohorts(), queryFn: getCohortsBlock });

export const weekBlockQueryOptions = () =>
  queryOptions({ queryKey: dashboardKeys.week(), queryFn: getWeekBlock });

export const studentsBlockQueryOptions = () =>
  queryOptions({ queryKey: dashboardKeys.students(), queryFn: getStudentsBlock });

export const systemBlockQueryOptions = () =>
  queryOptions({ queryKey: dashboardKeys.system(), queryFn: getSystemBlock });
