import { queryOptions } from '@tanstack/react-query';

import { getQrMe } from '@/api/attendance';
import { qrKeys } from '@/lib/query/query-key';

/** 기수별 QR과 오늘 내 출결(GET /api/qr/me) */
export const qrMeQueryOptions = () =>
  queryOptions({
    queryKey: qrKeys.me,
    queryFn: getQrMe,
    // SPEC: 08 PM 결정(2026-12-27) 휴대폰으로 스캔하고 돌아오면 항상 새 출결을 보여 준다
    staleTime: 0,
  });
