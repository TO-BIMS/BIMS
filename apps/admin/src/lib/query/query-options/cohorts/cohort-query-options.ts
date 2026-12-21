import { queryOptions } from '@tanstack/react-query';

import { getCohorts } from '@/api/cohorts';
import { cohortKeys } from '@/lib/query/query-key';

export const cohortListQueryOptions = () =>
  queryOptions({ queryKey: cohortKeys.list(), queryFn: getCohorts });
