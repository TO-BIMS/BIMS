import { queryOptions } from '@tanstack/react-query';

import { getApplication, getApplications } from '@/api/applications';
import { applicationKeys } from '@/lib/query/query-key';
import type { ApplicationListQuery } from '@/lib/schema/applications';

export const applicationListQueryOptions = (query: ApplicationListQuery) =>
  queryOptions({
    queryKey: applicationKeys.list(query),
    queryFn: () => getApplications(query),
  });

export const applicationDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: applicationKeys.detail(id),
    queryFn: () => getApplication(id),
  });
