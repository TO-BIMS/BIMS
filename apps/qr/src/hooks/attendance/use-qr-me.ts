import { useQuery } from '@tanstack/react-query';

import { qrMeQueryOptions } from '@/lib/query/query-options/attendance';

export const useQrMe = () => useQuery(qrMeQueryOptions());
