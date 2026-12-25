import { useQuery } from '@tanstack/react-query';

import { applicationListQueryOptions } from '@/lib/query/query-options/applications';
import type { ApplicationListQuery } from '@/lib/schema/applications';

export const useApplications = (query: ApplicationListQuery) =>
  useQuery(applicationListQueryOptions(query));
