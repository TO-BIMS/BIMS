import { useQuery } from '@tanstack/react-query';

import { applicationDetailQueryOptions } from '@/lib/query/query-options/applications';

export const useApplication = (id: string) => useQuery(applicationDetailQueryOptions(id));
